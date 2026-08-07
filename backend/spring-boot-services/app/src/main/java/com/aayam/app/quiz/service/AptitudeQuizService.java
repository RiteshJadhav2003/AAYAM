package com.aayam.app.quiz.service;

import com.aayam.app.common.exception.BadRequestException;
import com.aayam.app.common.exception.NotFoundException;
import com.aayam.app.common.identity.AppUser;
import com.aayam.app.common.identity.AppUserRepository;
import com.aayam.app.quiz.dto.*;
import com.aayam.app.quiz.entity.AptitudeQuestion;
import com.aayam.app.quiz.entity.AptitudeQuiz;
import com.aayam.app.quiz.entity.AptitudeQuizResponse;
import com.aayam.app.quiz.repository.AptitudeQuizRepository;
import com.aayam.app.quiz.repository.AptitudeQuizResponseRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Aptitude quizzes are objective (single-correct-option MCQ) - this service
 * mirrors TechnicalQuizService exactly: same session lifecycle, same
 * objective scoring approach, same status vocabulary. Submission is scored
 * deterministically against each question's correctOptionIndex, producing a
 * QuizEvaluationResultDto (score%, correct count, and a green/red
 * per-question breakdown).
 *
 * The session lifecycle (start/resume/expire, anti-loop guard) mirrors
 * StudentBehavioralQuizController.cs, same as Technical.
 *
 * The evaluation result is serialized into the same `geminiAnalysis` column
 * the entity already had (repurposed as a generic "analysis payload" column
 * rather than adding + migrating a new one) - toHistoryItemDto() below is
 * the only place that needs to know that.
 */
@Service
public class AptitudeQuizService {

    private static final String STATUS_IN_PROGRESS = "InProgress";
    private static final String STATUS_SUBMITTED = "Submitted";
    private static final String STATUS_EXPIRED = "Expired";

    private final AptitudeQuizRepository quizRepository;
    private final AptitudeQuizResponseRepository responseRepository;
    private final AppUserRepository appUserRepository;
    private final ObjectMapper objectMapper;

    public AptitudeQuizService(AptitudeQuizRepository quizRepository,
                                 AptitudeQuizResponseRepository responseRepository,
                                 AppUserRepository appUserRepository,
                                 ObjectMapper objectMapper) {
        this.quizRepository = quizRepository;
        this.responseRepository = responseRepository;
        this.appUserRepository = appUserRepository;
        this.objectMapper = objectMapper;
    }

    // ---------- Public quiz browsing ----------

    public List<AptitudeQuiz> getAllQuizzes() {
        return quizRepository.findAll();
    }

    public AptitudeQuiz getQuizById(Integer id) {
        return quizRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Aptitude quiz not found with ID: " + id));
    }

    // ---------- Admin quiz CRUD ----------

    public AptitudeQuiz createQuiz(QuizAdminDto dto) {
        if (dto.getTitle() == null || dto.getTitle().isBlank()) {
            throw new BadRequestException("The Title field is strictly required.");
        }
        if (quizRepository.findAll().stream().anyMatch(q -> q.getTitle().equalsIgnoreCase(dto.getTitle().trim()))) {
            throw new BadRequestException("A quiz with the title '" + dto.getTitle() + "' already exists.");
        }

        AptitudeQuiz quiz = AptitudeQuiz.builder()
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

    public AptitudeQuiz updateQuiz(Integer id, QuizAdminDto dto) {
        AptitudeQuiz quiz = getQuizById(id);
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
            throw new NotFoundException("Aptitude quiz not found with ID: " + id);
        }
        quizRepository.deleteById(id);
    }

    // ---------- Student session flow ----------

    public StartSessionResponseDto startOrResumeQuiz(Integer quizId, Integer userId) {
        AptitudeQuiz quiz = quizRepository.findById(quizId)
                .filter(AptitudeQuiz::getIsActive)
                .orElseThrow(() -> new NotFoundException("Quiz configuration not found or inactive."));

        Optional<AptitudeQuizResponse> existing = responseRepository
                .findFirstByAptitudeQuizIdAndUserIdAndStatus(quizId, userId, STATUS_IN_PROGRESS);

        if (existing.isPresent()) {
            AptitudeQuizResponse session = existing.get();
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

        responseRepository.findFirstByAptitudeQuizIdAndUserIdAndStatusOrderBySubmittedAtDesc(
                        quizId, userId, STATUS_SUBMITTED)
                .filter(last -> last.getSubmittedAt() != null
                        && Duration.between(last.getSubmittedAt(), LocalDateTime.now()).getSeconds() < 15)
                .ifPresent(last -> {
                    throw new BadRequestException("Redirecting you back to your history hub...");
                });

        AptitudeQuizResponse newSession = responseRepository.save(AptitudeQuizResponse.builder()
                .aptitudeQuizId(quizId)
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
        AptitudeQuizResponse session = responseRepository.findById(responseId)
                .orElseThrow(() -> new NotFoundException("Assessment session context (ID: " + responseId + ") was not found."));

        if (STATUS_SUBMITTED.equals(session.getStatus())) {
            throw new BadRequestException("This assessment record has already been submitted.");
        }

        try {
            Map<String, String> answers = submissionDto.getAnswers() != null ? submissionDto.getAnswers() : Map.of();
            session.setAnswersJson(objectMapper.writeValueAsString(answers));

            AptitudeQuiz quiz = quizRepository.findById(session.getAptitudeQuizId()).orElse(null);
            QuizEvaluationResultDto evaluation = scoreSubmission(quiz, answers);
            session.setGeminiAnalysis(objectMapper.writeValueAsString(evaluation));
            session.setSubmittedAt(LocalDateTime.now());
            session.setStatus(STATUS_SUBMITTED);

            AptitudeQuizResponse saved = responseRepository.save(session);
            return QuizResponseDto.builder()
                    .responseId(saved.getId())
                    .quizId(saved.getAptitudeQuizId())
                    .userId(saved.getUserId())
                    .startedAt(saved.getStartedAt())
                    .submittedAt(saved.getSubmittedAt())
                    .geminiAnalysis(saved.getGeminiAnalysis())
                    .status(saved.getStatus())
                    .build();
        } catch (BadRequestException e) {
            throw e;
        } catch (Exception e) {
            throw new RuntimeException("Failed to process aptitude quiz submission", e);
        }
    }

    private QuizEvaluationResultDto scoreSubmission(AptitudeQuiz quiz, Map<String, String> answers) {
        if (quiz == null || quiz.getQuestions().isEmpty()) {
            return QuizEvaluationResultDto.builder()
                    .totalQuestions(0).correctCount(0).scorePercentage(0.0)
                    .evaluations(List.of())
                    .build();
        }

        List<AnswerEvaluationDto> evaluations = new ArrayList<>();
        int correctCount = 0;

        for (AptitudeQuestion question : quiz.getQuestions()) {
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
                .sorted(Comparator.comparing((AptitudeQuizResponse r) ->
                        r.getSubmittedAt() != null ? r.getSubmittedAt() : r.getStartedAt()).reversed())
                .map(this::toHistoryItemDto)
                .collect(Collectors.toList());
    }

    public QuizHistoryItemDto getReportDetails(Integer responseId) {
        AptitudeQuizResponse response = responseRepository.findById(responseId)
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
                .map(AptitudeQuizResponse::getUserId)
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
        List<AptitudeQuizResponse> responses = responseRepository.findAll().stream()
                .filter(r -> STATUS_SUBMITTED.equalsIgnoreCase(r.getStatus()))
                .filter(r -> quizId == null || quizId.equals(r.getAptitudeQuizId()))
                .collect(Collectors.toList());

        // Group responses by userId to find each user's BEST attempt score
        Map<Integer, List<AptitudeQuizResponse>> userResponsesMap = responses.stream()
                .collect(Collectors.groupingBy(AptitudeQuizResponse::getUserId));

        List<QuizLeaderboardEntryDto> leaderboardEntries = new ArrayList<>();

        for (Map.Entry<Integer, List<AptitudeQuizResponse>> entry : userResponsesMap.entrySet()) {
            Integer userId = entry.getKey();
            List<AptitudeQuizResponse> userAttempts = entry.getValue();

            AptitudeQuizResponse bestAttempt = null;
            QuizEvaluationResultDto bestEval = null;
            double maxScore = -1.0;

            for (AptitudeQuizResponse resp : userAttempts) {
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
                        .category("Aptitude")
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

    private QuizSessionDto toSessionDto(AptitudeQuizResponse session) {
        return QuizSessionDto.builder()
                .id(session.getId())
                .aptitudeQuizId(session.getAptitudeQuizId())
                .userId(session.getUserId())
                .startedAt(session.getStartedAt())
                .status(session.getStatus())
                .build();
    }

    private QuizHistoryItemDto toHistoryItemDto(AptitudeQuizResponse response) {
        AptitudeQuiz quiz = quizRepository.findById(response.getAptitudeQuizId()).orElse(null);
        AppUser user = appUserRepository.findById(response.getUserId()).orElse(null);
        String name = (user != null && user.getName() != null && !user.getName().isBlank())
                ? user.getName() : "Candidate #" + response.getUserId();

        return QuizHistoryItemDto.builder()
                .id(response.getId())
                .quizId(response.getAptitudeQuizId())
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
