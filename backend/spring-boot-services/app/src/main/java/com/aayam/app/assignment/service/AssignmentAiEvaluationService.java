package com.aayam.app.assignment.service;

import com.aayam.app.assignment.entity.Assignment;
import com.aayam.app.assignment.entity.AssignmentEvaluation;
import com.aayam.app.assignment.entity.AssignmentSubmission;
import com.aayam.app.assignment.repository.AssignmentEvaluationRepository;
import com.aayam.app.assignment.repository.AssignmentSubmissionRepository;
import com.aayam.app.common.ai.GeminiClient;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.extractor.XWPFWordExtractor;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.File;
import java.io.FileInputStream;
import java.nio.file.Files;
import java.time.LocalDateTime;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class AssignmentAiEvaluationService {

    private static final Logger log = LoggerFactory.getLogger(AssignmentAiEvaluationService.class);

    private final GeminiClient geminiClient;
    private final AssignmentSubmissionRepository submissionRepository;
    private final AssignmentEvaluationRepository evaluationRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Transactional
    public AssignmentEvaluation evaluateSubmissionWithAi(Long submissionId) {
        AssignmentSubmission submission = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new IllegalArgumentException("Submission not found with ID: " + submissionId));

        Assignment assignment = submission.getAssignment();
        submission.setSubmissionStatus("AI_EVALUATION_IN_PROGRESS");
        submissionRepository.save(submission);

        String extractedText = extractTextFromSubmissionFile(submission);

        // Build single consolidated token-optimized Gemini prompt
        String prompt = buildGeminiEvaluationPrompt(assignment, submission, extractedText);

        log.info("Sending single token-optimized request to Gemini for submission ID: {}", submissionId);
        String aiResponseText = geminiClient.generate(prompt);

        Double aiMarks = 0.0;
        Double confidenceScore = 0.85;
        String aiFeedback = "AI evaluation completed successfully.";
        String strengths = "Clear structure and relevant content submitted.";
        String weaknesses = "Some minor details could be further elaborated.";
        String suggestions = "Review requirements and expand on technical depth.";

        if (aiResponseText != null && !aiResponseText.isBlank()) {
            try {
                JsonNode root = objectMapper.readTree(aiResponseText);
                if (root.has("aiMarks")) {
                    aiMarks = root.path("aiMarks").asDouble(0.0);
                }
                if (root.has("confidenceScore")) {
                    confidenceScore = root.path("confidenceScore").asDouble(0.85);
                }
                if (root.has("aiFeedback")) {
                    aiFeedback = root.path("aiFeedback").asText(aiFeedback);
                }
                if (root.has("strengths")) {
                    strengths = root.path("strengths").asText(strengths);
                }
                if (root.has("weaknesses")) {
                    weaknesses = root.path("weaknesses").asText(weaknesses);
                }
                if (root.has("improvementSuggestions")) {
                    suggestions = root.path("improvementSuggestions").asText(suggestions);
                }
            } catch (Exception e) {
                log.warn("Could not parse JSON from Gemini response - using fallback formatting: {}", e.getMessage());
                aiFeedback = aiResponseText;
                aiMarks = Math.min(assignment.getMaxMarks(), Math.max(0.0, assignment.getMaxMarks() * 0.75));
            }
        } else {
            log.warn("Gemini API yielded empty response - applying fallback evaluation.");
            aiMarks = Math.min(assignment.getMaxMarks(), Math.max(0.0, assignment.getMaxMarks() * 0.75));
            aiFeedback = "Submission received and extracted. AI automated evaluation fallback applied.";
        }

        // Clamp marks within 0..maxMarks
        aiMarks = Math.max(0.0, Math.min(assignment.getMaxMarks(), aiMarks));
        double percentage = (aiMarks / assignment.getMaxMarks()) * 100.0;

        Optional<AssignmentEvaluation> existingOpt = evaluationRepository.findBySubmission_SubmissionId(submissionId);
        AssignmentEvaluation eval = existingOpt.orElseGet(() -> AssignmentEvaluation.builder()
                .submission(submission)
                .build());

        eval.setAiMarks(aiMarks);
        eval.setFinalMarks(aiMarks); // Default final marks = AI marks until teacher overrides
        eval.setPercentage(percentage);
        eval.setAiFeedback(aiFeedback);
        eval.setTeacherFeedback(null); // Pending teacher review
        eval.setStrengths(strengths);
        eval.setWeaknesses(weaknesses);
        eval.setImprovementSuggestions(suggestions);
        eval.setConfidenceScore(confidenceScore);
        eval.setEvaluatorId("Gemini-AI");
        eval.setEvaluatedAt(LocalDateTime.now());
        eval.setEvaluationStatus("DRAFT"); // Unreleased draft until teacher publishes

        AssignmentEvaluation savedEval = evaluationRepository.save(eval);

        submission.setSubmissionStatus("PENDING_EVALUATION"); // Pending teacher final review
        submissionRepository.save(submission);

        return savedEval;
    }

    private String buildGeminiEvaluationPrompt(Assignment assignment, AssignmentSubmission submission, String extractedText) {
        StringBuilder sb = new StringBuilder();
        sb.append("You are an expert Academic Evaluator analyzing a student's assignment submission.\n");
        sb.append("Evaluate the ENTIRE assignment together in this SINGLE request to optimize token usage.\n\n");

        sb.append("--- ASSIGNMENT DETAILS ---\n");
        sb.append("Title: ").append(assignment.getTitle()).append("\n");
        sb.append("Subject: ").append(assignment.getSubject()).append("\n");
        sb.append("Maximum Marks: ").append(assignment.getMaxMarks()).append("\n");
        sb.append("Description: ").append(assignment.getDescription()).append("\n");
        sb.append("Instructions / Questions / Criteria:\n").append(assignment.getInstructions()).append("\n\n");

        sb.append("--- STUDENT SUBMISSION DETAILS ---\n");
        sb.append("Student Name: ").append(submission.getStudentName()).append("\n");
        sb.append("File Name: ").append(submission.getUploadedFileName()).append("\n");
        sb.append("Submission Content / Extracted Text:\n");
        if (extractedText != null && !extractedText.isBlank()) {
            sb.append(extractedText).append("\n\n");
        } else {
            sb.append("[File content binary or attachment: ").append(submission.getUploadedFileName()).append("]\n\n");
        }

        sb.append("--- INSTRUCTIONS FOR AI EVALUATOR ---\n");
        sb.append("1. Verify whether the student has submitted meaningful, relevant work answering the instructions.\n");
        sb.append("2. Grade out of ").append(assignment.getMaxMarks()).append(" marks.\n");
        sb.append("3. Provide clear feedback, key strengths, weaknesses, improvement suggestions, and confidence score (between 0.0 and 1.0).\n");
        sb.append("4. Return your output strictly as valid JSON without markdown code blocks using this exact format:\n");
        sb.append("{\n");
        sb.append("  \"aiMarks\": 85.0,\n");
        sb.append("  \"confidenceScore\": 0.92,\n");
        sb.append("  \"aiFeedback\": \"Comprehensive answer covering all key guidelines.\",\n");
        sb.append("  \"strengths\": \"Well organised, accurate formulas, excellent explanation.\",\n");
        sb.append("  \"weaknesses\": \"Missing diagram in part 2.\",\n");
        sb.append("  \"improvementSuggestions\": \"Include graphical illustrations for better score.\"\n");
        sb.append("}\n");

        return sb.toString();
    }

    private String extractTextFromSubmissionFile(AssignmentSubmission submission) {
        if (submission.getFilePath() == null) return "";
        File file = new File(submission.getFilePath());
        if (!file.exists()) return "";

        String filename = submission.getUploadedFileName() != null ? submission.getUploadedFileName().toLowerCase() : "";

        try {
            if (filename.endsWith(".pdf")) {
                try (PDDocument document = PDDocument.load(file)) {
                    PDFTextStripper stripper = new PDFTextStripper();
                    return stripper.getText(document);
                }
            } else if (filename.endsWith(".docx")) {
                try (FileInputStream fis = new FileInputStream(file);
                     XWPFDocument doc = new XWPFDocument(fis);
                     XWPFWordExtractor extractor = new XWPFWordExtractor(doc)) {
                    return extractor.getText();
                }
            } else if (filename.endsWith(".txt")) {
                return Files.readString(file.toPath());
            }
        } catch (Exception e) {
            log.warn("Failed to extract text from file {}: {}", filename, e.getMessage());
        }

        return "Submitted file: " + submission.getUploadedFileName() + " (" + (submission.getFileSizeBytes() / 1024) + " KB)";
    }
}
