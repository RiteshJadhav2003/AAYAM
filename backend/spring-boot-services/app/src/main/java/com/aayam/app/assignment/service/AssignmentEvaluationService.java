package com.aayam.app.assignment.service;

import com.aayam.app.assignment.dto.EvaluationRequest;
import com.aayam.app.assignment.dto.EvaluationResponse;
import com.aayam.app.assignment.entity.Assignment;
import com.aayam.app.assignment.entity.AssignmentEvaluation;
import com.aayam.app.assignment.entity.AssignmentSubmission;
import com.aayam.app.assignment.repository.AssignmentEvaluationRepository;
import com.aayam.app.assignment.repository.AssignmentSubmissionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class AssignmentEvaluationService {

    private final AssignmentSubmissionRepository submissionRepository;
    private final AssignmentEvaluationRepository evaluationRepository;
    private final AssignmentAiEvaluationService aiEvaluationService;
    private final AssignmentNotificationService notificationService;

    @Transactional
    public EvaluationResponse evaluateOrOverrideSubmission(Long submissionId, EvaluationRequest req, String evaluatorId) {
        AssignmentSubmission submission = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new IllegalArgumentException("Submission not found with ID: " + submissionId));

        Assignment assignment = submission.getAssignment();

        Optional<AssignmentEvaluation> evalOpt = evaluationRepository.findBySubmission_SubmissionId(submissionId);
        AssignmentEvaluation eval;

        if (evalOpt.isEmpty()) {
            // Trigger AI evaluation first if none exists yet
            eval = aiEvaluationService.evaluateSubmissionWithAi(submissionId);
        } else {
            eval = evalOpt.get();
        }

        if (req.getFinalMarks() != null) {
            double finalMarks = Math.max(0.0, Math.min(assignment.getMaxMarks(), req.getFinalMarks()));
            eval.setFinalMarks(finalMarks);
            eval.setPercentage((finalMarks / assignment.getMaxMarks()) * 100.0);
        }

        if (req.getTeacherFeedback() != null) {
            eval.setTeacherFeedback(req.getTeacherFeedback());
        }

        eval.setEvaluatorId(evaluatorId);
        eval.setEvaluatedAt(LocalDateTime.now());

        boolean isPublishing = Boolean.TRUE.equals(req.getPublish());
        if (isPublishing) {
            eval.setEvaluationStatus("PUBLISHED");
            submission.setSubmissionStatus("EVALUATED");
            submissionRepository.save(submission);

            // Send notification to student that evaluation results are published
            notificationService.sendNotification(submission.getStudentId(), "Assignment Results Released",
                    "Your evaluation for '" + assignment.getTitle() + "' has been published.",
                    "EVALUATION_PUBLISHED", assignment.getAssignmentId());
        } else {
            eval.setEvaluationStatus("DRAFT");
        }

        AssignmentEvaluation saved = evaluationRepository.save(eval);

        return EvaluationResponse.builder()
                .evaluationId(saved.getEvaluationId())
                .aiMarks(saved.getAiMarks())
                .finalMarks(saved.getFinalMarks())
                .percentage(saved.getPercentage())
                .aiFeedback(saved.getAiFeedback())
                .teacherFeedback(saved.getTeacherFeedback())
                .strengths(saved.getStrengths())
                .weaknesses(saved.getWeaknesses())
                .improvementSuggestions(saved.getImprovementSuggestions())
                .confidenceScore(saved.getConfidenceScore())
                .evaluatorId(saved.getEvaluatorId())
                .evaluatedAt(saved.getEvaluatedAt())
                .evaluationStatus(saved.getEvaluationStatus())
                .build();
    }
}
