package com.aayam.app.assignment.service;

import com.aayam.app.assignment.dto.*;
import com.aayam.app.assignment.entity.Assignment;
import com.aayam.app.assignment.entity.AssignmentEvaluation;
import com.aayam.app.assignment.entity.AssignmentSubmission;
import com.aayam.app.assignment.repository.AssignmentEvaluationRepository;
import com.aayam.app.assignment.repository.AssignmentRepository;
import com.aayam.app.assignment.repository.AssignmentSubmissionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AssignmentService {

    private final AssignmentRepository assignmentRepository;
    private final AssignmentSubmissionRepository submissionRepository;
    private final AssignmentEvaluationRepository evaluationRepository;
    private final AssignmentNotificationService notificationService;

    @Transactional
    public AssignmentResponse createAssignment(AssignmentCreateRequest req, String adminUsername) {
        Assignment assignment = Assignment.builder()
                .title(req.getTitle())
                .description(req.getDescription())
                .subject(req.getSubject())
                .instructions(req.getInstructions())
                .maxMarks(req.getMaxMarks() != null ? req.getMaxMarks() : 100.0)
                .deadline(req.getDeadline())
                .allowedFileTypes(req.getAllowedFileTypes() != null ? req.getAllowedFileTypes() : "PDF,DOC,DOCX,ZIP,PPT,PPTX")
                .maxFileSize(req.getMaxFileSize() != null ? req.getMaxFileSize() : 10485760L)
                .status(req.getStatus() != null ? req.getStatus() : "ACTIVE")
                .allowLateSubmission(req.getAllowLateSubmission() != null && req.getAllowLateSubmission())
                .allowResubmission(req.getAllowResubmission() != null && req.getAllowResubmission())
                .createdBy(adminUsername)
                .build();

        Assignment saved = assignmentRepository.save(assignment);
        
        // Broadcast notification to candidates
        notificationService.sendNotification(0, "New Assignment Published", 
                "New assignment '" + saved.getTitle() + "' has been published.", 
                "NEW_ASSIGNMENT", saved.getAssignmentId());

        return mapToResponse(saved, null);
    }

    @Transactional
    public AssignmentResponse updateAssignment(Long id, AssignmentUpdateRequest req) {
        Assignment assignment = assignmentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Assignment not found with ID: " + id));

        if (req.getTitle() != null) assignment.setTitle(req.getTitle());
        if (req.getDescription() != null) assignment.setDescription(req.getDescription());
        if (req.getSubject() != null) assignment.setSubject(req.getSubject());
        if (req.getInstructions() != null) assignment.setInstructions(req.getInstructions());
        if (req.getMaxMarks() != null) assignment.setMaxMarks(req.getMaxMarks());
        if (req.getDeadline() != null) assignment.setDeadline(req.getDeadline());
        if (req.getAllowedFileTypes() != null) assignment.setAllowedFileTypes(req.getAllowedFileTypes());
        if (req.getMaxFileSize() != null) assignment.setMaxFileSize(req.getMaxFileSize());
        if (req.getStatus() != null) assignment.setStatus(req.getStatus());
        if (req.getAllowLateSubmission() != null) assignment.setAllowLateSubmission(req.getAllowLateSubmission());
        if (req.getAllowResubmission() != null) assignment.setAllowResubmission(req.getAllowResubmission());

        Assignment updated = assignmentRepository.save(assignment);
        return mapToResponse(updated, null);
    }

    @Transactional
    public void deleteAssignment(Long id) {
        if (!assignmentRepository.existsById(id)) {
            throw new IllegalArgumentException("Assignment not found with ID: " + id);
        }
        assignmentRepository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public List<AssignmentResponse> getAllAssignmentsForAdmin(String subject, String search, String status) {
        List<Assignment> assignments = assignmentRepository.searchAssignments(subject, search, status);
        return assignments.stream()
                .map(a -> mapToResponse(a, null))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<AssignmentResponse> getActiveAssignmentsForStudent(Integer studentId, String subject, String search) {
        List<Assignment> assignments = assignmentRepository.findActiveAssignments(subject, search);
        return assignments.stream()
                .map(a -> mapToResponse(a, studentId))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public AssignmentResponse getAssignmentById(Long id, Integer studentId) {
        Assignment assignment = assignmentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Assignment not found with ID: " + id));
        return mapToResponse(assignment, studentId);
    }

    public AssignmentResponse mapToResponse(Assignment a, Integer studentId) {
        LocalDateTime now = LocalDateTime.now();
        boolean isExpired = a.getDeadline() != null && now.isAfter(a.getDeadline());
        long remainingSeconds = 0;
        if (a.getDeadline() != null && !isExpired) {
            remainingSeconds = Math.max(0, Duration.between(now, a.getDeadline()).getSeconds());
        }

        String studentStatus = "NOT_STARTED";
        SubmissionDetailResponse studentSubDetail = null;

        if (studentId != null) {
            Optional<AssignmentSubmission> subOpt = submissionRepository
                    .findByAssignment_AssignmentIdAndStudentId(a.getAssignmentId(), studentId);

            if (subOpt.isPresent()) {
                AssignmentSubmission sub = subOpt.get();
                studentStatus = sub.getSubmissionStatus();

                // Map evaluation if published or for student detail
                EvaluationResponse evalResp = null;
                Optional<AssignmentEvaluation> evalOpt = evaluationRepository.findBySubmission_SubmissionId(sub.getSubmissionId());
                if (evalOpt.isPresent() && "PUBLISHED".equals(evalOpt.get().getEvaluationStatus())) {
                    AssignmentEvaluation eval = evalOpt.get();
                    evalResp = EvaluationResponse.builder()
                            .evaluationId(eval.getEvaluationId())
                            .aiMarks(eval.getAiMarks())
                            .finalMarks(eval.getFinalMarks())
                            .percentage(eval.getPercentage())
                            .aiFeedback(eval.getAiFeedback())
                            .teacherFeedback(eval.getTeacherFeedback())
                            .strengths(eval.getStrengths())
                            .weaknesses(eval.getWeaknesses())
                            .improvementSuggestions(eval.getImprovementSuggestions())
                            .confidenceScore(eval.getConfidenceScore())
                            .evaluatorId(eval.getEvaluatorId())
                            .evaluatedAt(eval.getEvaluatedAt())
                            .evaluationStatus(eval.getEvaluationStatus())
                            .build();
                }

                studentSubDetail = SubmissionDetailResponse.builder()
                        .submissionId(sub.getSubmissionId())
                        .assignmentId(a.getAssignmentId())
                        .assignmentTitle(a.getTitle())
                        .maxMarks(a.getMaxMarks())
                        .studentId(sub.getStudentId())
                        .studentName(sub.getStudentName())
                        .studentEmail(sub.getStudentEmail())
                        .uploadedFileName(sub.getUploadedFileName())
                        .storedFileName(sub.getStoredFileName())
                        .fileSizeBytes(sub.getFileSizeBytes())
                        .uploadedAt(sub.getUploadedAt())
                        .submittedAt(sub.getSubmittedAt())
                        .submissionStatus(sub.getSubmissionStatus())
                        .evaluation(evalResp)
                        .build();
            } else if (isExpired && !Boolean.TRUE.equals(a.getAllowLateSubmission())) {
                studentStatus = "MISSED_DEADLINE";
            }
        }

        return AssignmentResponse.builder()
                .assignmentId(a.getAssignmentId())
                .title(a.getTitle())
                .description(a.getDescription())
                .subject(a.getSubject())
                .instructions(a.getInstructions())
                .maxMarks(a.getMaxMarks())
                .deadline(a.getDeadline())
                .allowedFileTypes(a.getAllowedFileTypes())
                .maxFileSize(a.getMaxFileSize())
                .status(a.getStatus())
                .allowLateSubmission(a.getAllowLateSubmission())
                .allowResubmission(a.getAllowResubmission())
                .createdBy(a.getCreatedBy())
                .createdAt(a.getCreatedAt())
                .updatedAt(a.getUpdatedAt())
                .studentSubmissionStatus(studentStatus)
                .remainingSeconds(remainingSeconds)
                .isDeadlineExpired(isExpired)
                .studentSubmission(studentSubDetail)
                .build();
    }
}
