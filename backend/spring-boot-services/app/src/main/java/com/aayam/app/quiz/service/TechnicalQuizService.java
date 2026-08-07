package com.aayam.app.quiz.service;

import com.aayam.app.common.exception.BadRequestException;
import com.aayam.app.common.exception.NotFoundException;
import com.aayam.app.common.identity.AppUser;
import com.aayam.app.common.identity.AppUserRepository;
import com.aayam.app.quiz.dto.*;
import com.aayam.app.quiz.entity.TechnicalQuestion;
import com.aayam.app.quiz.entity.TechnicalQuiz;
import com.aayam.app.quiz.entity.TechnicalQuizResponse;
import com.aayam.app.quiz.repository.TechnicalQuizRepository;
import com.aayam.app.quiz.repository.TechnicalQuizResponseRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Technical quizzes are objective (single-correct-option MCQ), so unlike
 * Aptitude/Behavioral there's no AI analysis step - submission is scored
 * deterministically against each question's correctOptionIndex, producing a
 * QuizEvaluationResultDto (score%, correct count, and a green/red
 * per-question breakdown - AnswerEvaluationDto.isCorrect is exactly what the
 * "GREEN/RED" comment on that DTO was already built for).
 *
 * The session lifecycle (start/resume/expire, anti-loop guard, status
 * vocabulary) still mirrors StudentBehavioralQuizController.cs exactly, for
 * the same reason AptitudeQuizService does.
 *
 * The evaluation result is serialized into the same `geminiAnalysis` column
 * the entity already had (repurposed as a generic "analysis payload" column
 * rather than adding + migrating a new one) - toHistoryItemDto() below is
 * the only place that needs to know that.
 */
@Service
public class TechnicalQuizService {

    private static final String STATUS_IN_PROGRESS = "InProgress";
    private static final String STATUS_SUBMITTED = "Submitted";
    private static final String STATUS_EXPIRED = "Expired";

    private final TechnicalQuizRepository quizRepository;
    private final TechnicalQuizResponseRepository responseRepository;
    private final AppUserRepository appUserRepository;
    private final ObjectMapper objectMapper;

    public TechnicalQuizService(TechnicalQuizRepository quizRepository,
                                 TechnicalQuizResponseRepository responseRepository,
                                 AppUserRepository appUserRepository,
                                 ObjectMapper objectMapper) {
        this.quizRepository = quizRepository;
        this.responseRepository = responseRepository;
        this.appUserRepository = appUserRepository;
        this.objectMapper = objectMapper;
    }

    // ---------- Public quiz browsing ----------

    public List<TechnicalQuiz> getAllQuizzes() {
        return quizRepository.findAll();
    }

    public TechnicalQuiz getQuizById(Integer id) {
        return quizRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Technical quiz not found with ID: " + id));
    }

    // ---------- Admin quiz CRUD ----------

    public TechnicalQuiz createQuiz(QuizAdminDto dto) {
        if (dto.getTitle() == null || dto.getTitle().isBlank()) {
            throw new BadRequestException("The Title field is strictly required.");
        }
        if (quizRepository.findAll().stream().anyMatch(q -> q.getTitle().equalsIgnoreCase(dto.getTitle().trim()))) {
            throw new BadRequestException("A quiz with the title '" + dto.getTitle() + "' already exists.");
        }

        TechnicalQuiz quiz = TechnicalQuiz.builder()
                .title(dto.getTitle().trim())
                .description(dto.getDescription())
                .imageUrl(dto.getImageUrl())
                .durationInMinutes(dto.getDurationInMinutes())
                .totalQuestionsAllowed(dto.getTotalQuestionsAllowed())
                .isActive(dto.getIsActive() != null ? dto.getIsActive() : true)
                .createdAt(LocalDateTime.now())
                .build();
        return quizRepository.save(quiz);
    }

    public TechnicalQuiz updateQuiz(Integer id, QuizAdminDto dto) {
        TechnicalQuiz quiz = getQuizById(id);
        quiz.setTitle(dto.getTitle());
        quiz.setDescription(dto.getDescription());
        quiz.setImageUrl(dto.getImageUrl());
        quiz.setDurationInMinutes(dto.getDurationInMinutes());
        quiz.setTotalQuestionsAllowed(dto.getTotalQuestionsAllowed());
        if (dto.getIsActive() != null) quiz.setIsActive(dto.getIsActive());
        return quizRepository.save(quiz);
    }

    public void deleteQuiz(Integer id) {
        if (!quizRepository.existsById(id)) {
            throw new NotFoundException("Technical quiz not found with ID: " + id);
        }
        quizRepository.deleteById(id);
    }

    // ---------- Student session flow ----------

    public StartSessionResponseDto startOrResumeQuiz(Integer quizId, Integer userId) {
        TechnicalQuiz quiz = quizRepository.findById(quizId)
                .filter(TechnicalQuiz::getIsActive)
                .orElseThrow(() -> new NotFoundException("Quiz configuration not found or inactive."));

        Optional<TechnicalQuizResponse> existing = responseRepository
                .findFirstByTechnicalQuizIdAndUserIdAndStatus(quizId, userId, STATUS_IN_PROGRESS);

        if (existing.isPresent()) {
            TechnicalQuizResponse session = existing.get();
            long elapsedSeconds = Duration.between(session.getStartedAt(), LocalDateTime.now()).getSeconds();
            long totalSeconds = quiz.getDurationInMinutes() * 60L;

            if (elapsedSeconds >= totalSeconds) {
                session.setStatus(STATUS_EXPIRED);
                responseRepository.save(session);
                throw new BadRequestException("Your previous attempt expired. Please restart the quiz from the hub.");
            }

            return StartSessionResponseDto.builder()
                    .session(toSessionDto(session))
                    .remainingSeconds(totalSeconds - elapsedSeconds)
                    .build();
        }

        responseRepository.findFirstByTechnicalQuizIdAndUserIdAndStatusOrderBySubmittedAtDesc(
                        quizId, userId, STATUS_SUBMITTED)
                .filter(last -> last.getSubmittedAt() != null
                        && Duration.between(last.getSubmittedAt(), LocalDateTime.now()).getSeconds() < 15)
                .ifPresent(last -> {
                    throw new BadRequestException("Redirecting you back to your history hub...");
                });

        TechnicalQuizResponse newSession = responseRepository.save(TechnicalQuizResponse.builder()
                .technicalQuizId(quizId)
                .userId(userId)
                .startedAt(LocalDateTime.now())
                .answersJson("{}")
                .geminiAnalysis("")
                .status(STATUS_IN_PROGRESS)
                .build());

        return StartSessionResponseDto.builder()
                .session(toSessionDto(newSession))
                .remainingSeconds(quiz.getDurationInMinutes() * 60L)
                .build();
    }

    // ---------- Submit + objective scoring ----------

    public QuizResponseDto submitSession(Integer responseId, QuizSubmissionDto submissionDto) {
        TechnicalQuizResponse session = responseRepository.findById(responseId)
                .orElseThrow(() -> new NotFoundException("Assessment session context (ID: " + responseId + ") was not found."));

        if (STATUS_SUBMITTED.equals(session.getStatus())) {
            throw new BadRequestException("This assessment record has already been submitted.");
        }

        try {
            Map<String, String> answers = submissionDto.getAnswers() != null ? submissionDto.getAnswers() : Map.of();
            session.setAnswersJson(objectMapper.writeValueAsString(answers));

            TechnicalQuiz quiz = quizRepository.findById(session.getTechnicalQuizId()).orElse(null);
            QuizEvaluationResultDto evaluation = scoreSubmission(quiz, answers);
            session.setGeminiAnalysis(objectMapper.writeValueAsString(evaluation));
            session.setSubmittedAt(LocalDateTime.now());
            session.setStatus(STATUS_SUBMITTED);

            TechnicalQuizResponse saved = responseRepository.save(session);
            return QuizResponseDto.builder()
                    .responseId(saved.getId())
                    .quizId(saved.getTechnicalQuizId())
                    .userId(saved.getUserId())
                    .startedAt(saved.getStartedAt())
                    .submittedAt(saved.getSubmittedAt())
                    .geminiAnalysis(saved.getGeminiAnalysis())
                    .status(saved.getStatus())
                    .build();
        } catch (BadRequestException e) {
            throw e;
        } catch (Exception e) {
            throw new RuntimeException("Failed to process technical quiz submission", e);
        }
    }

    private QuizEvaluationResultDto scoreSubmission(TechnicalQuiz quiz, Map<String, String> answers) {
        if (quiz == null || quiz.getQuestions().isEmpty()) {
            return QuizEvaluationResultDto.builder()
                    .totalQuestions(0).correctCount(0).scorePercentage(0.0)
                    .evaluations(List.of())
                    .build();
        }

        List<AnswerEvaluationDto> evaluations = new ArrayList<>();
        int correctCount = 0;

        for (TechnicalQuestion question : quiz.getQuestions()) {
            String submitted = answers.get(String.valueOf(question.getId()));

            List<String> options;
            try {
                options = objectMapper.readValue(question.getOptions(), new TypeReference<List<String>>() {});
            } catch (Exception e) {
                options = List.of();
            }

            String correctAnswerText = (question.getCorrectOptionIndex() != null
                    && question.getCorrectOptionIndex() >= 0
                    && question.getCorrectOptionIndex() < options.size())
                    ? options.get(question.getCorrectOptionIndex())
                    : null;

            boolean isCorrect = submitted != null && correctAnswerText != null
                    && submitted.trim().equalsIgnoreCase(correctAnswerText.trim());
            if (isCorrect) correctCount++;

            evaluations.add(AnswerEvaluationDto.builder()
                    .questionId(question.getId())
                    .questionText(question.getQuestionText())
                    .submittedAnswer(submitted)
                    .correctAnswer(correctAnswerText)
                    .isCorrect(isCorrect)
                    .build());
        }

        int total = quiz.getQuestions().size();
        double percentage = total > 0 ? Math.round((correctCount * 10000.0) / total) / 100.0 : 0.0;

        return QuizEvaluationResultDto.builder()
                .totalQuestions(total)
                .correctCount(correctCount)
                .scorePercentage(percentage)
                .evaluations(evaluations)
                .build();
    }

    // ---------- History / report ----------

    public List<QuizHistoryItemDto> getStudentHistory(Integer userId) {
        return responseRepository.findByUserId(userId).stream()
                .sorted(Comparator.comparing((TechnicalQuizResponse r) ->
                        r.getSubmittedAt() != null ? r.getSubmittedAt() : r.getStartedAt()).reversed())
                .map(this::toHistoryItemDto)
                .collect(Collectors.toList());
    }

    public QuizHistoryItemDto getReportDetails(Integer responseId) {
        TechnicalQuizResponse response = responseRepository.findById(responseId)
                .orElseThrow(() -> new NotFoundException("Assessment report data not found."));
        return toHistoryItemDto(response);
    }

    // ---------- Admin global tracking ----------

    public List<QuizHistoryItemDto> getGlobalHistory() {
        return responseRepository.findAllByOrderByStartedAtDesc().stream()
                .map(this::toHistoryItemDto)
                .collect(Collectors.toList());
    }

    public List<GlobalUserActivityDto> getGlobalUsers() {
        List<Integer> userIds = responseRepository.findAll().stream()
                .map(TechnicalQuizResponse::getUserId)
                .filter(Objects::nonNull)
                .distinct()
                .collect(Collectors.toList());

        List<GlobalUserActivityDto> result = new ArrayList<>();
        for (Integer uid : userIds) {
            Optional<AppUser> userOpt = appUserRepository.findById(uid);
            if (userOpt.isPresent() && userOpt.get().getName() != null && !userOpt.get().getName().isBlank()) {
                AppUser u = userOpt.get();
                result.add(GlobalUserActivityDto.builder().id(u.getId()).name(u.getName()).email(u.getEmail()).build());
            } else {
                result.add(GlobalUserActivityDto.builder()
                        .id(uid)
                        .name("Candidate #" + uid)
                        .email("candidate" + uid + "@system.local")
                        .build());
            }
        }
        return result;
    }

    // ---------- Leaderboard functionality (Best score considered) ----------

    public List<QuizLeaderboardEntryDto> getLeaderboard() {
        return getLeaderboardByQuizId(null);
    }

    public List<QuizLeaderboardEntryDto> getLeaderboardByQuizId(Integer quizId) {
        List<TechnicalQuizResponse> responses = responseRepository.findAll().stream()
                .filter(r -> STATUS_SUBMITTED.equalsIgnoreCase(r.getStatus()))
                .filter(r -> quizId == null || quizId.equals(r.getTechnicalQuizId()))
                .collect(Collectors.toList());

        // Group responses by userId to find each user's BEST attempt score
        Map<Integer, List<TechnicalQuizResponse>> userResponsesMap = responses.stream()
                .collect(Collectors.groupingBy(TechnicalQuizResponse::getUserId));

        List<QuizLeaderboardEntryDto> leaderboardEntries = new ArrayList<>();

        for (Map.Entry<Integer, List<TechnicalQuizResponse>> entry : userResponsesMap.entrySet()) {
            Integer userId = entry.getKey();
            List<TechnicalQuizResponse> userAttempts = entry.getValue();

            TechnicalQuizResponse bestAttempt = null;
            QuizEvaluationResultDto bestEval = null;
            double maxScore = -1.0;

            for (TechnicalQuizResponse resp : userAttempts) {
                QuizEvaluationResultDto eval = null;
                try {
                    if (resp.getGeminiAnalysis() != null) {
                        eval = objectMapper.readValue(resp.getGeminiAnalysis(), QuizEvaluationResultDto.class);
                    }
                } catch (Exception ignored) {}

                double score = (eval != null && eval.getScorePercentage() != null) ? eval.getScorePercentage() : 0.0;
                if (score > maxScore || bestAttempt == null) {
                    maxScore = score;
                    bestAttempt = resp;
                    bestEval = eval;
                }
            }

            if (bestAttempt != null) {
                AppUser user = appUserRepository.findById(userId).orElse(null);
                String name = (user != null && user.getName() != null && !user.getName().isBlank())
                        ? user.getName() : "Candidate #" + userId;
                String email = (user != null && user.getEmail() != null) ? user.getEmail() : "";

                leaderboardEntries.add(QuizLeaderboardEntryDto.builder()
                        .userId(userId)
                        .userName(name)
                        .userEmail(email)
                        .bestScorePercentage(maxScore >= 0 ? maxScore : 0.0)
                        .correctCount(bestEval != null ? bestEval.getCorrectCount() : 0)
                        .totalQuestions(bestEval != null ? bestEval.getTotalQuestions() : 0)
                        .testsAttempted(userAttempts.size())
                        .category("Technical")
                        .lastSubmittedAt(bestAttempt.getSubmittedAt() != null ? bestAttempt.getSubmittedAt() : bestAttempt.getStartedAt())
                        .build());
            }
        }

        // Sort descending by best score percentage
        leaderboardEntries.sort((a, b) -> {
            int scoreComp = Double.compare(
                    b.getBestScorePercentage() != null ? b.getBestScorePercentage() : 0.0,
                    a.getBestScorePercentage() != null ? a.getBestScorePercentage() : 0.0
            );
            if (scoreComp != 0) return scoreComp;
            if (b.getLastSubmittedAt() != null && a.getLastSubmittedAt() != null) {
                return b.getLastSubmittedAt().compareTo(a.getLastSubmittedAt());
            }
            return 0;
        });

        int rank = 1;
        for (QuizLeaderboardEntryDto item : leaderboardEntries) {
            item.setRank(rank++);
        }

        return leaderboardEntries;
    }

    private QuizSessionDto toSessionDto(TechnicalQuizResponse session) {
        return QuizSessionDto.builder()
                .id(session.getId())
                .technicalQuizId(session.getTechnicalQuizId())
                .userId(session.getUserId())
                .startedAt(session.getStartedAt())
                .status(session.getStatus())
                .build();
    }

    private QuizHistoryItemDto toHistoryItemDto(TechnicalQuizResponse response) {
        TechnicalQuiz quiz = quizRepository.findById(response.getTechnicalQuizId()).orElse(null);
        AppUser user = appUserRepository.findById(response.getUserId()).orElse(null);
        String name = (user != null && user.getName() != null && !user.getName().isBlank())
                ? user.getName() : "Candidate #" + response.getUserId();

        return QuizHistoryItemDto.builder()
                .id(response.getId())
                .quizId(response.getTechnicalQuizId())
                .quizTitle(quiz != null ? quiz.getTitle() : "Unknown quiz")
                .imageUrl(quiz != null ? quiz.getImageUrl() : null)
                .userId(response.getUserId())
                .studentName(name)
                .startedAt(response.getStartedAt())
                .submittedAt(response.getSubmittedAt())
                .status(response.getStatus())
                .analysis(response.getGeminiAnalysis()) // JSON-serialized QuizEvaluationResultDto
                .build();
    }
}
