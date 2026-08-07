package com.aayam.app.coding.service;

import com.aayam.app.coding.dto.*;
import com.aayam.app.coding.entity.CodingContest;
import com.aayam.app.coding.entity.CodingQuestion;
import com.aayam.app.coding.entity.CodingQuizResponse;
import com.aayam.app.coding.repository.CodingContestRepository;
import com.aayam.app.coding.repository.CodingQuestionRepository;
import com.aayam.app.coding.repository.CodingQuizResponseRepository;
import com.aayam.app.common.ai.GeminiClient;
import com.aayam.app.common.exception.BadRequestException;
import com.aayam.app.common.exception.NotFoundException;
import com.aayam.app.common.identity.AppUser;
import com.aayam.app.common.identity.AppUserRepository;
import com.aayam.app.quiz.dto.GlobalUserActivityDto;
import com.aayam.app.quiz.dto.QuizHistoryItemDto;
import com.aayam.app.quiz.dto.QuizLeaderboardEntryDto;
import com.aayam.app.quiz.dto.QuizResponseDto;
import com.aayam.app.quiz.dto.QuizSessionDto;
import com.aayam.app.quiz.dto.StartSessionResponseDto;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class CodingContestService {

    private static final Logger log = LoggerFactory.getLogger(CodingContestService.class);

    private static final String STATUS_IN_PROGRESS = "InProgress";
    private static final String STATUS_SUBMITTED = "Submitted";
    private static final String STATUS_EXPIRED = "Expired";
    private static final int MAX_QUESTIONS_PER_CONTEST = 5;

    private final CodingContestRepository contestRepository;
    private final CodingQuestionRepository questionRepository;
    private final CodingQuizResponseRepository responseRepository;
    private final AppUserRepository appUserRepository;
    private final GeminiClient geminiClient;
    private final ObjectMapper objectMapper;

    public CodingContestService(CodingContestRepository contestRepository,
                                CodingQuestionRepository questionRepository,
                                CodingQuizResponseRepository responseRepository,
                                AppUserRepository appUserRepository,
                                GeminiClient geminiClient,
                                ObjectMapper objectMapper) {
        this.contestRepository = contestRepository;
        this.questionRepository = questionRepository;
        this.responseRepository = responseRepository;
        this.appUserRepository = appUserRepository;
        this.geminiClient = geminiClient;
        this.objectMapper = objectMapper;
    }

    // ---------- Admin & Public Contest Management ----------

    public List<CodingContest> getAllContests() {
        return contestRepository.findAll();
    }

    public CodingContest getContestById(Integer id) {
        return contestRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Coding contest not found with ID: " + id));
    }

    public CodingContest createContest(CodingContestDto dto) {
        if (dto.getTitle() == null || dto.getTitle().isBlank()) {
            throw new BadRequestException("The Title field is strictly required.");
        }

        int maxAllowed = dto.getTotalQuestionsAllowed() != null ? Math.min(dto.getTotalQuestionsAllowed(), MAX_QUESTIONS_PER_CONTEST) : MAX_QUESTIONS_PER_CONTEST;

        CodingContest contest = CodingContest.builder()
                .title(dto.getTitle().trim())
                .description(dto.getDescription())
                .imageUrl(dto.getImageUrl())
                .durationInMinutes(dto.getDurationInMinutes() != null ? dto.getDurationInMinutes() : 30)
                .totalQuestionsAllowed(maxAllowed)
                .isActive(dto.getIsActive() != null ? dto.getIsActive() : true)
                .createdAt(LocalDateTime.now())
                .build();

        return contestRepository.save(contest);
    }

    public CodingContest updateContest(Integer id, CodingContestDto dto) {
        CodingContest contest = getContestById(id);
        if (dto.getTitle() != null && !dto.getTitle().isBlank()) {
            contest.setTitle(dto.getTitle().trim());
        }
        contest.setDescription(dto.getDescription());
        contest.setImageUrl(dto.getImageUrl());
        if (dto.getDurationInMinutes() != null) {
            contest.setDurationInMinutes(dto.getDurationInMinutes());
        }
        if (dto.getTotalQuestionsAllowed() != null) {
            contest.setTotalQuestionsAllowed(Math.min(dto.getTotalQuestionsAllowed(), MAX_QUESTIONS_PER_CONTEST));
        }
        if (dto.getIsActive() != null) {
            contest.setIsActive(dto.getIsActive());
        }
        return contestRepository.save(contest);
    }

    public void deleteContest(Integer id) {
        if (!contestRepository.existsById(id)) {
            throw new NotFoundException("Coding contest not found with ID: " + id);
        }
        contestRepository.deleteById(id);
    }

    // ---------- Question Management ----------

    public List<CodingQuestion> getQuestionsByContestId(Integer contestId) {
        return questionRepository.findByContestId(contestId);
    }

    public CodingQuestion addQuestion(CodingQuestionDto dto) {
        if (dto.getContestId() == null) {
            throw new BadRequestException("Contest ID is required to add a question.");
        }
        CodingContest contest = getContestById(dto.getContestId());

        int currentCount = questionRepository.countByContestId(dto.getContestId());
        if (currentCount >= MAX_QUESTIONS_PER_CONTEST) {
            throw new BadRequestException("Maximum limit of " + MAX_QUESTIONS_PER_CONTEST + " questions reached for this contest.");
        }

        CodingQuestion question = CodingQuestion.builder()
                .contest(contest)
                .title(dto.getTitle() != null ? dto.getTitle().trim() : "Coding Question " + (currentCount + 1))
                .problemStatement(dto.getProblemStatement() != null ? dto.getProblemStatement() : "")
                .sampleInput(dto.getSampleInput())
                .sampleOutput(dto.getSampleOutput())
                .constraints(dto.getConstraints())
                .difficulty(dto.getDifficulty() != null ? dto.getDifficulty() : "Medium")
                .marks(dto.getMarks() != null ? dto.getMarks() : 10)
                .build();

        return questionRepository.save(question);
    }

    public CodingQuestion updateQuestion(Integer id, CodingQuestionDto dto) {
        CodingQuestion question = questionRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Coding question not found with ID: " + id));

        if (dto.getTitle() != null) question.setTitle(dto.getTitle());
        if (dto.getProblemStatement() != null) question.setProblemStatement(dto.getProblemStatement());
        if (dto.getSampleInput() != null) question.setSampleInput(dto.getSampleInput());
        if (dto.getSampleOutput() != null) question.setSampleOutput(dto.getSampleOutput());
        if (dto.getConstraints() != null) question.setConstraints(dto.getConstraints());
        if (dto.getDifficulty() != null) question.setDifficulty(dto.getDifficulty());
        if (dto.getMarks() != null) question.setMarks(dto.getMarks());

        return questionRepository.save(question);
    }

    public void deleteQuestion(Integer id) {
        if (!questionRepository.existsById(id)) {
            throw new NotFoundException("Coding question not found with ID: " + id);
        }
        questionRepository.deleteById(id);
    }

    // ---------- Candidate Test Session Flow ----------

    public StartSessionResponseDto startOrResumeQuiz(Integer contestId, Integer userId) {
        CodingContest contest = contestRepository.findById(contestId)
                .filter(CodingContest::getIsActive)
                .orElseThrow(() -> new NotFoundException("Coding contest not found or inactive."));

        List<CodingQuizResponse> existingSessions = responseRepository
                .findByCodingContestIdAndUserId(contestId, userId).stream()
                .filter(r -> STATUS_IN_PROGRESS.equals(r.getStatus()))
                .sorted(Comparator.comparing(CodingQuizResponse::getStartedAt).reversed())
                .collect(Collectors.toList());

        long totalSeconds = contest.getDurationInMinutes() * 60L;

        if (!existingSessions.isEmpty()) {
            CodingQuizResponse primarySession = existingSessions.get(0);

            for (int i = 1; i < existingSessions.size(); i++) {
                CodingQuizResponse duplicate = existingSessions.get(i);
                duplicate.setStatus(STATUS_EXPIRED);
                responseRepository.save(duplicate);
            }

            long elapsedSeconds = Duration.between(primarySession.getStartedAt(), LocalDateTime.now()).getSeconds();

            if (elapsedSeconds < totalSeconds) {
                return StartSessionResponseDto.builder()
                        .session(toSessionDto(primarySession))
                        .remainingSeconds(totalSeconds - elapsedSeconds)
                        .build();
            } else {
                primarySession.setStatus(STATUS_EXPIRED);
                responseRepository.save(primarySession);
                throw new BadRequestException("Your previous test session expired. Please view your report or restart.");
            }
        }

        responseRepository.findFirstByCodingContestIdAndUserIdAndStatusOrderBySubmittedAtDesc(
                        contestId, userId, STATUS_SUBMITTED)
                .filter(last -> last.getSubmittedAt() != null
                        && Duration.between(last.getSubmittedAt(), LocalDateTime.now()).getSeconds() < 10)
                .ifPresent(last -> {
                    throw new BadRequestException("Redirecting to test report...");
                });

        CodingQuizResponse newSession = responseRepository.save(CodingQuizResponse.builder()
                .codingContestId(contestId)
                .userId(userId)
                .startedAt(LocalDateTime.now())
                .submissionsJson("[]")
                .geminiAnalysis("")
                .status(STATUS_IN_PROGRESS)
                .totalScore(0.0)
                .maxScore((double) (contest.getQuestions().size() * 10))
                .build());

        return StartSessionResponseDto.builder()
                .session(toSessionDto(newSession))
                .remainingSeconds(contest.getDurationInMinutes() * 60L)
                .build();
    }

    public QuizResponseDto submitSession(Integer responseId, CodingSubmissionDto submissionDto) {
        CodingQuizResponse session = responseRepository.findById(responseId)
                .orElseThrow(() -> new NotFoundException("Coding session (ID: " + responseId + ") not found."));

        if (STATUS_SUBMITTED.equals(session.getStatus())) {
            throw new BadRequestException("This coding assessment has already been submitted.");
        }

        try {
            CodingContest contest = contestRepository.findById(session.getCodingContestId()).orElse(null);
            List<CodingQuestion> questions = contest != null ? contest.getQuestions() : List.of();

            Map<Integer, CodingQuestionSubmissionDto> submissionMap = new HashMap<>();
            if (submissionDto != null && submissionDto.getSubmissions() != null) {
                for (CodingQuestionSubmissionDto item : submissionDto.getSubmissions()) {
                    if (item.getQuestionId() != null) {
                        submissionMap.put(item.getQuestionId(), item);
                    }
                }
            }

            List<CodingQuestionEvaluationDto> evaluations = new ArrayList<>();
            double totalScore = 0.0;
            double maxScore = 0.0;

            for (CodingQuestion q : questions) {
                CodingQuestionSubmissionDto sub = submissionMap.get(q.getId());
                String code = sub != null ? sub.getSubmittedCode() : "";
                String lang = (sub != null && sub.getLanguage() != null && !sub.getLanguage().isBlank())
                        ? sub.getLanguage() : "java";

                CodingQuestionEvaluationDto eval = evaluateQuestionWithGemini(q, code, lang);
                evaluations.add(eval);
                totalScore += eval.getScore();
                maxScore += eval.getMaxScore();
            }

            double accuracyPercentage = maxScore > 0 ? Math.round((totalScore / maxScore) * 10000.0) / 100.0 : 0.0;
            if (totalScore == 0.0) {
                accuracyPercentage = 0.0;
            }

            CodingEvaluationResultDto resultDto = CodingEvaluationResultDto.builder()
                    .totalQuestions(questions.size())
                    .totalScore(totalScore)
                    .maxScore(maxScore)
                    .scorePercentage(accuracyPercentage)
                    .accuracyPercentage(accuracyPercentage)
                    .evaluations(evaluations)
                    .build();

            session.setSubmissionsJson(objectMapper.writeValueAsString(submissionDto != null ? submissionDto.getSubmissions() : List.of()));
            session.setGeminiAnalysis(objectMapper.writeValueAsString(resultDto));
            session.setTotalScore(totalScore);
            session.setMaxScore(maxScore);
            session.setSubmittedAt(LocalDateTime.now());
            session.setStatus(STATUS_SUBMITTED);

            CodingQuizResponse saved = responseRepository.save(session);

            List<CodingQuizResponse> orphans = responseRepository.findByCodingContestIdAndUserId(saved.getCodingContestId(), saved.getUserId());
            for (CodingQuizResponse r : orphans) {
                if (!r.getId().equals(saved.getId()) && STATUS_IN_PROGRESS.equals(r.getStatus())) {
                    r.setStatus(STATUS_EXPIRED);
                    responseRepository.save(r);
                }
            }

            return QuizResponseDto.builder()
                    .responseId(saved.getId())
                    .quizId(saved.getCodingContestId())
                    .userId(saved.getUserId())
                    .startedAt(saved.getStartedAt())
                    .submittedAt(saved.getSubmittedAt())
                    .geminiAnalysis(saved.getGeminiAnalysis())
                    .status(saved.getStatus())
                    .build();

        } catch (BadRequestException e) {
            throw e;
        } catch (Exception e) {
            log.error("Error evaluating coding submission", e);
            throw new RuntimeException("Failed to evaluate coding assessment submission", e);
        }
    }

    private CodingQuestionEvaluationDto evaluateQuestionWithGemini(CodingQuestion question, String code, String language) {
        int maxMarks = question.getMarks() != null && question.getMarks() > 0 ? question.getMarks() : 10;

        if (isUntouchedOrEmptyCode(code)) {
            return CodingQuestionEvaluationDto.builder()
                    .questionId(question.getId())
                    .questionTitle(question.getTitle())
                    .submittedCode(code != null ? code : "")
                    .language(language)
                    .score(0.0)
                    .maxScore((double) maxMarks)
                    .status("Empty")
                    .description("No code was submitted or starter template was untouched.")
                    .syntaxValid(false)
                    .logicStatus("NO_CODE")
                    .feedback("No code was submitted or starter template was untouched.")
                    .build();
        }

        String title = question.getTitle() != null ? question.getTitle() : "Coding Problem";
        String statement = question.getProblemStatement() != null ? question.getProblemStatement() : "N/A";
        String constraints = (question.getConstraints() != null && !question.getConstraints().equalsIgnoreCase("null")) 
                ? question.getConstraints() : "None";
        String sampleInput = (question.getSampleInput() != null && !question.getSampleInput().equalsIgnoreCase("null")) 
                ? question.getSampleInput() : "None";
        String sampleOutput = (question.getSampleOutput() != null && !question.getSampleOutput().equalsIgnoreCase("null")) 
                ? question.getSampleOutput() : "None";

        String prompt = "You are an objective automated code evaluator for a coding assessment. Your primary evaluation metric is LOGIC AND ALGORITHM CORRECTNESS.\n\n"
                + "PROBLEM DETAILS:\n"
                + "Title: " + title + "\n"
                + "Problem Statement: " + statement + "\n"
                + "Constraints: " + constraints + "\n"
                + "Sample Input: " + sampleInput + "\n"
                + "Sample Output: " + sampleOutput + "\n\n"
                + "SUBMISSION DETAILS:\n"
                + "Language: " + language + "\n"
                + "Max Marks: " + maxMarks + "\n\n"
                + "CANDIDATE CODE:\n"
                + "```\n" + code + "\n```\n\n"
                + "CRITICAL EVALUATION & GRADING DIRECTIVES:\n"
                + "1. LOGIC IS THE PRIMARY FOCUS:\n"
                + "   - If the core algorithmic logic is completely correct, award near full or full marks (" + maxMarks + ").\n"
                + "   - If the logic is sound but has minor syntax issues (e.g., missing semicolon, missing bracket, typo), DO NOT give 0. Deduct a tiny penalty for syntax but keep the score mostly intact based on logic quality.\n"
                + "   - ONLY award a score of 0 if the core algorithmic logic completely fails, is totally wrong, or is absent.\n"
                + "2. CONSTRAINTS & INPUT HANDLING:\n"
                + "   - If Constraints or Sample Input are 'None' or empty/null, ignore them completely during evaluation.\n"
                + "   - Candidates can use hardcoded variables/arrays inside main() or script body to demonstrate logic.\n"
                + "3. DYNAMIC SCORING:\n"
                + "   - Assign a score dynamically from 0.0 to " + maxMarks + " based on how close the logic is to the ideal solution.\n"
                + "   - Set 'syntaxValid' to false if there are syntax compilation issues, but calculate 'score' based on logical soundness.\n"
                + "4. DYNAMIC ONE-SENTENCE DESCRIPTION:\n"
                + "   - Provide a unique, natural, dynamic 1-sentence evaluation note summarizing the assessment (e.g., 'The core logic is correct, but a missing semicolon prevents compilation.', or 'Logic completely fails to address the problem requirements.').\n\n"
                + "OUTPUT FORMAT:\n"
                + "Respond STRICTLY with a valid JSON object matching this schema:\n"
                + "{\n"
                + "  \"score\": <number between 0 and " + maxMarks + ">,\n"
                + "  \"maxScore\": " + maxMarks + ",\n"
                + "  \"status\": \"<Correct | Partial | Incorrect>\",\n"
                + "  \"syntaxValid\": <true|false>,\n"
                + "  \"description\": \"<Dynamic single-sentence feedback>\"\n"
                + "}";

        String rawResponse = null;
        try {
            rawResponse = geminiClient.generate(prompt);
            log.info("Gemini Evaluation Response: {}", rawResponse);
        } catch (Exception e) {
            log.error("Gemini API call failed", e);
        }

        if (rawResponse != null && !rawResponse.isBlank()) {
            try {
                String jsonPayload = cleanJsonString(rawResponse);
                JsonNode root = objectMapper.readTree(jsonPayload);

                double questionMax = parseScoreNode(root.path("maxScore"), (double) maxMarks);
                double score = parseScoreNode(root.path("score"), 0.0);
                
                score = Math.max(0.0, Math.min(questionMax, score));

                String status = root.path("status").asText("Partial").trim();
                boolean syntaxValid = root.path("syntaxValid").asBoolean(true);
                String description = root.path("description").asText("Evaluated candidate code logic.");

                String logicStatus;
                if (score >= questionMax) {
                    logicStatus = "FULLY_CORRECT";
                } else if (score > 0) {
                    logicStatus = "PARTIALLY_CORRECT";
                } else {
                    logicStatus = "LOGIC_FAILURE";
                }

                return CodingQuestionEvaluationDto.builder()
                        .questionId(question.getId())
                        .questionTitle(question.getTitle())
                        .submittedCode(code)
                        .language(language)
                        .score(score)
                        .maxScore(questionMax)
                        .status(status)
                        .description(description)
                        .syntaxValid(syntaxValid)
                        .logicStatus(logicStatus)
                        .feedback(description)
                        .build();

            } catch (Exception e) {
                log.error("Failed to parse Gemini response payload. Raw output was: [{}]", rawResponse, e);
            }
        }

        String failureReason = "Evaluation failed due to service interruption.";
        return CodingQuestionEvaluationDto.builder()
                .questionId(question.getId())
                .questionTitle(question.getTitle())
                .submittedCode(code)
                .language(language)
                .score(0.0)
                .maxScore((double) maxMarks)
                .status("Incorrect")
                .description(failureReason)
                .syntaxValid(false)
                .logicStatus("EVALUATION_ERROR")
                .feedback(failureReason)
                .build();
    }
    
    private double parseScoreNode(JsonNode node, double fallback) {
        if (node == null || node.isMissingNode() || node.isNull()) {
            return fallback;
        }
        if (node.isNumber()) {
            return node.asDouble(fallback);
        }
        String text = node.asText("").trim();
        if (text.isEmpty()) {
            return fallback;
        }
        if (text.contains("/")) {
            text = text.split("/")[0].trim();
        }
        try {
            return Double.parseDouble(text);
        } catch (NumberFormatException e) {
            return fallback;
        }
    }

    private boolean isUntouchedOrEmptyCode(String code) {
        if (code == null || code.trim().isEmpty()) {
            return true;
        }

        String trimmed = code.trim();
        String noSingleComments = trimmed.replaceAll("//.*", "").replaceAll("#.*", "");
        String noComments = noSingleComments.replaceAll("/\\*.*?\\*/", "");
        String stripped = noComments.replaceAll("\\s+", "");

        if (stripped.isEmpty()) {
            return true;
        }

        return stripped.equalsIgnoreCase("publicclassSolution{publicstaticvoidmain(String[]args){}}")
            || stripped.equalsIgnoreCase("importsys;defmain():pass;if__name__==\"__main__\":main()")
            || stripped.equalsIgnoreCase("importsysdefmain():passif__name__==\"__main__\":main()")
            || stripped.equalsIgnoreCase("#include<iostream>#include<vector>usingnamespacestd;intmain(){return0;}")
            || stripped.equalsIgnoreCase("functionmain(){}main();")
            || stripped.equalsIgnoreCase("functionmain(){}");
    }

    private String cleanJsonString(String raw) {
        if (raw == null || raw.isBlank()) return "";
        
        String cleaned = raw.trim();
        
        if (cleaned.contains("```")) {
            cleaned = cleaned.replaceAll("```[a-zA-Z]*", "").replaceAll("```", "");
        }
        
        int firstBrace = cleaned.indexOf('{');
        int lastBrace = cleaned.lastIndexOf('}');
        
        if (firstBrace != -1 && lastBrace != -1 && lastBrace > firstBrace) {
            cleaned = cleaned.substring(firstBrace, lastBrace + 1);
        }
        
        return cleaned.trim();
    }

    // ---------- History & Admin Tracking ----------

    public List<QuizHistoryItemDto> getStudentHistory(Integer userId) {
        return responseRepository.findByUserId(userId).stream()
                .sorted(Comparator.comparing((CodingQuizResponse r) ->
                        r.getSubmittedAt() != null ? r.getSubmittedAt() : r.getStartedAt()).reversed())
                .map(this::toHistoryItemDto)
                .collect(Collectors.toList());
    }

    public QuizHistoryItemDto getReportDetails(Integer responseId) {
        CodingQuizResponse response = responseRepository.findById(responseId)
                .orElseThrow(() -> new NotFoundException("Coding assessment report data not found."));
        return toHistoryItemDto(response);
    }

    public List<QuizHistoryItemDto> getGlobalHistory() {
        return responseRepository.findAllByOrderByStartedAtDesc().stream()
                .map(this::toHistoryItemDto)
                .collect(Collectors.toList());
    }

    public List<GlobalUserActivityDto> getGlobalUsers() {
        List<Integer> userIds = responseRepository.findAll().stream()
                .map(CodingQuizResponse::getUserId)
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
        return getLeaderboardByContestId(null);
    }

    public List<QuizLeaderboardEntryDto> getLeaderboardByContestId(Integer contestId) {
        List<CodingQuizResponse> responses = responseRepository.findAll().stream()
                .filter(r -> STATUS_SUBMITTED.equalsIgnoreCase(r.getStatus()))
                .filter(r -> contestId == null || contestId.equals(r.getCodingContestId()))
                .collect(Collectors.toList());

        Map<Integer, List<CodingQuizResponse>> userResponsesMap = responses.stream()
                .collect(Collectors.groupingBy(CodingQuizResponse::getUserId));

        List<QuizLeaderboardEntryDto> leaderboardEntries = new ArrayList<>();

        for (Map.Entry<Integer, List<CodingQuizResponse>> entry : userResponsesMap.entrySet()) {
            Integer userId = entry.getKey();
            List<CodingQuizResponse> userAttempts = entry.getValue();

            CodingQuizResponse bestAttempt = null;
            double maxPercentage = -1.0;
            double maxScore = 0.0;
            double maxPossibleScore = 0.0;

            for (CodingQuizResponse resp : userAttempts) {
                double total = resp.getTotalScore() != null ? resp.getTotalScore() : 0.0;
                double max = resp.getMaxScore() != null && resp.getMaxScore() > 0 ? resp.getMaxScore() : 1.0;
                double pct = Math.round((total / max) * 10000.0) / 100.0;

                if (pct > maxPercentage || bestAttempt == null) {
                    maxPercentage = pct;
                    maxScore = total;
                    maxPossibleScore = max;
                    bestAttempt = resp;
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
                        .bestScorePercentage(maxPercentage >= 0 ? maxPercentage : 0.0)
                        .correctCount((int) maxScore)
                        .totalQuestions((int) maxPossibleScore)
                        .testsAttempted(userAttempts.size())
                        .category("Coding")
                        .lastSubmittedAt(bestAttempt.getSubmittedAt() != null ? bestAttempt.getSubmittedAt() : bestAttempt.getStartedAt())
                        .build());
            }
        }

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

    private QuizSessionDto toSessionDto(CodingQuizResponse session) {
        return QuizSessionDto.builder()
                .id(session.getId())
                .technicalQuizId(session.getCodingContestId())
                .userId(session.getUserId())
                .startedAt(session.getStartedAt())
                .status(session.getStatus())
                .build();
    }

    private QuizHistoryItemDto toHistoryItemDto(CodingQuizResponse response) {
        CodingContest contest = contestRepository.findById(response.getCodingContestId()).orElse(null);
        AppUser user = appUserRepository.findById(response.getUserId()).orElse(null);
        String name = (user != null && user.getName() != null && !user.getName().isBlank())
                ? user.getName() : "Candidate #" + response.getUserId();

        return QuizHistoryItemDto.builder()
                .id(response.getId())
                .quizId(response.getCodingContestId())
                .quizTitle(contest != null ? contest.getTitle() : "Coding Contest")
                .imageUrl(contest != null ? contest.getImageUrl() : null)
                .userId(response.getUserId())
                .studentName(name)
                .startedAt(response.getStartedAt())
                .submittedAt(response.getSubmittedAt())
                .status(response.getStatus())
                .analysis(response.getGeminiAnalysis())
                .build();
    }
}
