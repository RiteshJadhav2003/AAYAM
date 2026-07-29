package com.aayam.app.quiz.service;

import com.aayam.app.common.ai.GeminiClient;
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
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Aptitude quizzes are psychometric (weighted-option, trait-scored) - same
 * shape as Behavioral, just a different topic - so this service deliberately
 * mirrors StudentBehavioralQuizController.cs / AdminBehavioralQuizController.cs
 * turn for turn: same session start/resume/expire rules, same anti-loop
 * guard, same "InProgress" / "Submitted" / "Expired" status vocabulary.
 *
 * analyzeSubmission() calls the same Gemini endpoint CallGeminiStudioApi()
 * does on the .NET side (see GeminiClient), with a deterministic trait/point
 * tally as the fallback if the call fails or no key is configured - a
 * flaky third-party API should never be able to block a quiz submission.
 */
@Service
public class AptitudeQuizService {

    private static final String STATUS_IN_PROGRESS = "InProgress";
    private static final String STATUS_SUBMITTED = "Submitted";
    private static final String STATUS_EXPIRED = "Expired";

    private final AptitudeQuizRepository quizRepository;
    private final AptitudeQuizResponseRepository responseRepository;
    private final AppUserRepository appUserRepository;
    private final GeminiClient geminiClient;
    private final ObjectMapper objectMapper;

    public AptitudeQuizService(AptitudeQuizRepository quizRepository,
                                AptitudeQuizResponseRepository responseRepository,
                                AppUserRepository appUserRepository,
                                GeminiClient geminiClient,
                                ObjectMapper objectMapper) {
        this.quizRepository = quizRepository;
        this.responseRepository = responseRepository;
        this.appUserRepository = appUserRepository;
        this.geminiClient = geminiClient;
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

    // ---------- Student session flow (mirrors StudentBehavioralQuizController.StartQuiz) ----------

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

        // Anti-loop guard: don't let a refresh/back-button instantly spin up a
        // fresh retake within 15 seconds of a just-completed submission.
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

    // ---------- Submit (mirrors StudentBehavioralQuizController.SubmitQuizAnswers) ----------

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
            session.setGeminiAnalysis(analyzeSubmission(quiz, answers));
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
        } catch (Exception e) {
            throw new RuntimeException("Failed to process aptitude quiz submission", e);
        }
    }

    /**
     * Builds the same structured Q&A text .NET's CallGeminiStudioApi() does,
     * asks Gemini for a psychometric analysis, and falls back to a
     * deterministic trait/point tally if Gemini isn't configured or the
     * call fails for any reason (network blip, quota, etc.) - a third-party
     * API being flaky should never block a student's submission.
     */
    private String analyzeSubmission(AptitudeQuiz quiz, Map<String, String> answers) {
        if (quiz == null || quiz.getQuestions().isEmpty()) {
            return "No questions were available to analyze for this attempt.";
        }

        if (geminiClient.isConfigured()) {
            String structuredQA = buildStructuredQA(quiz, answers);
            String prompt = """
                    You are a distinguished Industrial-Organizational Psychologist.
                    Analyze the candidate's answers below from the Aptitude Evaluation Quiz titled '%s'.

                    Candidate's Answers:
                    %s

                    Evaluate the candidate and generate a professional, structured JSON report containing:
                    - An Overall Aptitude Score (integer 0-100)
                    - Detailed score breakdown for the traits observed in their answers
                    - Core Strengths observed
                    - Key Areas for Improvement
                    - A comprehensive executive critique summary.

                    IMPORTANT: Respond ONLY with a valid, clean JSON object. Do not include any conversational text outside of the JSON structure.
                    """.formatted(quiz.getTitle(), structuredQA);

            String geminiResult = geminiClient.generate(prompt);
            if (geminiResult != null) {
                return geminiResult;
            }
        }

        return deterministicTraitSummary(quiz, answers);
    }

    private String buildStructuredQA(AptitudeQuiz quiz, Map<String, String> answers) {
        List<String> qaList = new ArrayList<>();
        for (AptitudeQuestion question : quiz.getQuestions()) {
            String submitted = answers.get(String.valueOf(question.getId()));
            if (submitted != null) {
                qaList.add("Question: \"" + question.getQuestionText() + "\"\nCandidate Selection: \"" + submitted + "\"");
            }
        }
        return String.join("\n\n", qaList);
    }

    private String deterministicTraitSummary(AptitudeQuiz quiz, Map<String, String> answers) {
        Map<String, Integer> traitTotals = new LinkedHashMap<>();
        int answered = 0;

        for (AptitudeQuestion question : quiz.getQuestions()) {
            String submitted = answers.get(String.valueOf(question.getId()));
            if (submitted == null) continue;
            answered++;

            try {
                JsonNode options = objectMapper.readTree(question.getOptions());
                for (JsonNode opt : options) {
                    String text = opt.path("text").asText("");
                    if (text.equalsIgnoreCase(submitted)) {
                        String trait = opt.path("trait").asText("General");
                        int points = opt.path("points").asInt(0);
                        traitTotals.merge(trait, points, Integer::sum);
                        break;
                    }
                }
            } catch (Exception ignored) {
                // Malformed options JSON for this question - skip scoring it, don't fail the whole submission.
            }
        }

        StringBuilder sb = new StringBuilder();
        sb.append("Aptitude Assessment Summary\n");
        sb.append("Answered ").append(answered).append(" of ").append(quiz.getQuestions().size()).append(" questions.\n\n");
        if (traitTotals.isEmpty()) {
            sb.append("No scoring data could be derived from the submitted answers.");
        } else {
            sb.append("Trait breakdown:\n");
            traitTotals.forEach((trait, total) -> sb.append("- ").append(trait).append(": ").append(total).append(" pts\n"));
        }
        return sb.toString();
    }

    // ---------- History / report (mirrors GetStudentHistory / GetReportDetails) ----------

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

    // ---------- Admin global tracking (mirrors GetGlobalUsers / GetGlobalHistory) ----------

    public List<QuizHistoryItemDto> getGlobalHistory() {
        return responseRepository.findAllByOrderByStartedAtDesc().stream()
                .map(this::toHistoryItemDto)
                .collect(Collectors.toList());
    }

    public List<GlobalUserActivityDto> getGlobalUsers() {
        List<Integer> userIds = responseRepository.findAll().stream()
                .map(AptitudeQuizResponse::getUserId)
                .distinct()
                .collect(Collectors.toList());

        return appUserRepository.findAllById(userIds).stream()
                .map(u -> GlobalUserActivityDto.builder().id(u.getId()).name(u.getName()).email(u.getEmail()).build())
                .collect(Collectors.toList());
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
        return QuizHistoryItemDto.builder()
                .id(response.getId())
                .quizId(response.getAptitudeQuizId())
                .quizTitle(quiz != null ? quiz.getTitle() : "Unknown quiz")
                .imageUrl(quiz != null ? quiz.getImageUrl() : null)
                .userId(response.getUserId())
                .studentName(user != null ? user.getName() : "Unknown student")
                .startedAt(response.getStartedAt())
                .submittedAt(response.getSubmittedAt())
                .status(response.getStatus())
                .analysis(response.getGeminiAnalysis())
                .build();
    }
}
