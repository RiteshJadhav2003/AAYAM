package com.aayam.app.assignment.service;

import com.aayam.app.assignment.dto.SubmissionDetailResponse;
import com.aayam.app.assignment.dto.SubmissionUploadResponse;
import com.aayam.app.assignment.dto.EvaluationResponse;
import com.aayam.app.assignment.entity.Assignment;
import com.aayam.app.assignment.entity.AssignmentEvaluation;
import com.aayam.app.assignment.entity.AssignmentSubmission;
import com.aayam.app.assignment.repository.AssignmentEvaluationRepository;
import com.aayam.app.assignment.repository.AssignmentRepository;
import com.aayam.app.assignment.repository.AssignmentSubmissionRepository;
import com.aayam.app.common.identity.AppUser;
import com.aayam.app.common.identity.UserRoleLookupRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AssignmentSubmissionService {

    private static final Logger log = LoggerFactory.getLogger(AssignmentSubmissionService.class);
    private static final String UPLOAD_DIR = "uploads/assignments";

    private final AssignmentRepository assignmentRepository;
    private final AssignmentSubmissionRepository submissionRepository;
    private final AssignmentEvaluationRepository evaluationRepository;
    private final UserRoleLookupRepository userRoleLookupRepository;
    private final AssignmentNotificationService notificationService;

    @Transactional
    public SubmissionUploadResponse uploadAssignmentFile(Long assignmentId, Integer studentId, MultipartFile file) throws IOException {
        Assignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new IllegalArgumentException("Assignment not found with ID: " + assignmentId));

        if (!"ACTIVE".equalsIgnoreCase(assignment.getStatus())) {
            throw new IllegalStateException("This assignment is currently inactive.");
        }

        LocalDateTime now = LocalDateTime.now();
        boolean isLate = assignment.getDeadline() != null && now.isAfter(assignment.getDeadline());

        if (isLate && !Boolean.TRUE.equals(assignment.getAllowLateSubmission())) {
            throw new IllegalStateException("The submission deadline for this assignment has expired.");
        }

        // File Validations
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Uploaded file cannot be empty.");
        }

        long maxAllowedBytes = assignment.getMaxFileSize() != null ? assignment.getMaxFileSize() : 10485760L;
        if (file.getSize() > maxAllowedBytes) {
            throw new IllegalArgumentException("File size exceeds maximum allowed limit of " + (maxAllowedBytes / (1024 * 1024)) + "MB.");
        }

        String originalFilename = file.getOriginalFilename();
        String extension = getFileExtension(originalFilename);

        validateAllowedFileType(extension, assignment.getAllowedFileTypes());
        validateNotCorrupted(file, extension);

        // Fetch student name & email
        String studentName = "Student #" + studentId;
        String studentEmail = "";
        Optional<AppUser> userOpt = userRoleLookupRepository.findById(studentId);
        if (userOpt.isPresent()) {
            studentName = userOpt.get().getName() != null ? userOpt.get().getName() : studentName;
            studentEmail = userOpt.get().getEmail() != null ? userOpt.get().getEmail() : "";
        }

        // Check existing submission record
        Optional<AssignmentSubmission> existingOpt = submissionRepository
                .findByAssignment_AssignmentIdAndStudentId(assignmentId, studentId);

        if (existingOpt.isPresent()) {
            AssignmentSubmission existing = existingOpt.get();
            String currentStatus = existing.getSubmissionStatus();

            boolean isAlreadyFinalized = "SUBMITTED".equals(currentStatus) || "EVALUATED".equals(currentStatus)
                    || "PENDING_EVALUATION".equals(currentStatus) || "AI_EVALUATION_IN_PROGRESS".equals(currentStatus);

            if (isAlreadyFinalized && !Boolean.TRUE.equals(assignment.getAllowResubmission())) {
                throw new IllegalStateException("You have already submitted this assignment and resubmission is disabled.");
            }
        }

        // Save file to disk
        Path uploadPath = Paths.get(UPLOAD_DIR);
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }

        String storedFileName = UUID.randomUUID().toString() + "_" + sanitizeFilename(originalFilename);
        Path targetPath = uploadPath.resolve(storedFileName);
        Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);

        AssignmentSubmission submission = existingOpt.orElseGet(() -> AssignmentSubmission.builder()
                .assignment(assignment)
                .studentId(studentId)
                .build());

        submission.setStudentName(studentName);
        submission.setStudentEmail(studentEmail);
        submission.setUploadedFileName(originalFilename);
        submission.setStoredFileName(storedFileName);
        submission.setFilePath(targetPath.toAbsolutePath().toString());
        submission.setFileSizeBytes(file.getSize());
        submission.setUploadedAt(now);
        submission.setSubmissionStatus("UPLOADED"); // Uploaded, waiting for final submit click

        AssignmentSubmission saved = submissionRepository.save(submission);

        return SubmissionUploadResponse.builder()
                .submissionId(saved.getSubmissionId())
                .assignmentId(assignmentId)
                .uploadedFileName(originalFilename)
                .fileSizeBytes(file.getSize())
                .uploadedAt(now)
                .submissionStatus("UPLOADED")
                .message("File uploaded successfully. Please click 'Submit Assignment' to finalize.")
                .build();
    }

    @Transactional
    public SubmissionDetailResponse finalizeSubmission(Long assignmentId, Integer studentId) {
        Assignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new IllegalArgumentException("Assignment not found with ID: " + assignmentId));

        AssignmentSubmission submission = submissionRepository
                .findByAssignment_AssignmentIdAndStudentId(assignmentId, studentId)
                .orElseThrow(() -> new IllegalStateException("No uploaded assignment file found to submit. Please upload a file first."));

        LocalDateTime now = LocalDateTime.now();
        boolean isLate = assignment.getDeadline() != null && now.isAfter(assignment.getDeadline());

        if (isLate && !Boolean.TRUE.equals(assignment.getAllowLateSubmission())) {
            throw new IllegalStateException("Submission deadline has passed.");
        }

        String finalStatus = isLate ? "LATE_SUBMISSION" : "SUBMITTED";
        submission.setSubmittedAt(now);
        submission.setSubmissionStatus(finalStatus);

        AssignmentSubmission updated = submissionRepository.save(submission);

        // Send submission confirmation notification to student
        notificationService.sendNotification(studentId, "Submission Successful",
                "Your submission for '" + assignment.getTitle() + "' was received successfully.",
                "SUBMISSION_SUCCESS", assignmentId);

        return mapToDetailResponse(updated, false);
    }

    @Transactional(readOnly = true)
    public SubmissionDetailResponse getStudentSubmission(Long assignmentId, Integer studentId) {
        Optional<AssignmentSubmission> subOpt = submissionRepository
                .findByAssignment_AssignmentIdAndStudentId(assignmentId, studentId);

        if (subOpt.isEmpty()) {
            return null;
        }

        return mapToDetailResponse(subOpt.get(), false);
    }

    @Transactional(readOnly = true)
    public List<SubmissionDetailResponse> getStudentSubmissionHistory(Integer studentId) {
        List<AssignmentSubmission> list = submissionRepository.findByStudentIdOrderByUploadedAtDesc(studentId);
        return list.stream()
                .map(sub -> mapToDetailResponse(sub, false))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<SubmissionDetailResponse> getSubmissionsForAdmin(Long assignmentId, String status) {
        List<AssignmentSubmission> list = submissionRepository.filterSubmissions(assignmentId, status);
        return list.stream()
                .map(sub -> mapToDetailResponse(sub, true)) // include full details for admin
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public SubmissionDetailResponse getSubmissionByIdForAdmin(Long submissionId) {
        AssignmentSubmission submission = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new IllegalArgumentException("Submission not found with ID: " + submissionId));
        return mapToDetailResponse(submission, true);
    }

    @Transactional(readOnly = true)
    public File getSubmissionFileForDownload(String storedFileName) {
        Path filePath = Paths.get(UPLOAD_DIR).resolve(storedFileName);
        File file = filePath.toFile();
        if (!file.exists() || !file.canRead()) {
            throw new IllegalArgumentException("Requested file could not be found or read.");
        }
        return file;
    }

    private SubmissionDetailResponse mapToDetailResponse(AssignmentSubmission sub, boolean isAdminView) {
        EvaluationResponse evalResp = null;
        Optional<AssignmentEvaluation> evalOpt = evaluationRepository.findBySubmission_SubmissionId(sub.getSubmissionId());

        if (evalOpt.isPresent()) {
            AssignmentEvaluation eval = evalOpt.get();
            // Show evaluation if it is published OR if viewed by Admin
            if (isAdminView || "PUBLISHED".equals(eval.getEvaluationStatus())) {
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
        }

        return SubmissionDetailResponse.builder()
                .submissionId(sub.getSubmissionId())
                .assignmentId(sub.getAssignment().getAssignmentId())
                .assignmentTitle(sub.getAssignment().getTitle())
                .maxMarks(sub.getAssignment().getMaxMarks())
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
    }

    private String getFileExtension(String filename) {
        if (filename == null || !filename.contains(".")) return "";
        return filename.substring(filename.lastIndexOf(".") + 1).toLowerCase();
    }

    private void validateAllowedFileType(String extension, String allowedTypesStr) {
        if (allowedTypesStr == null || allowedTypesStr.isBlank()) return;
        List<String> allowed = Arrays.stream(allowedTypesStr.split(","))
                .map(s -> s.trim().toLowerCase())
                .collect(Collectors.toList());

        if (!allowed.contains(extension)) {
            throw new IllegalArgumentException("File type '." + extension + "' is not allowed. Allowed formats: " + allowedTypesStr);
        }
    }

    private void validateNotCorrupted(MultipartFile file, String extension) {
        // Basic corrupt check for header signatures
        try {
            byte[] bytes = file.getBytes();
            if (bytes.length < 4) {
                throw new IllegalArgumentException("File appears to be corrupted or invalid.");
            }
            if ("pdf".equalsIgnoreCase(extension)) {
                String header = new String(bytes, 0, 4);
                if (!header.startsWith("%PDF")) {
                    throw new IllegalArgumentException("Uploaded file does not match a valid PDF structure.");
                }
            } else if ("zip".equalsIgnoreCase(extension) || "docx".equalsIgnoreCase(extension) || "pptx".equalsIgnoreCase(extension)) {
                // ZIP magic bytes: PK (0x50 0x4B)
                if (bytes[0] != 0x50 || bytes[1] != 0x4B) {
                    throw new IllegalArgumentException("Uploaded archive/document file is corrupt or invalid format.");
                }
            }
        } catch (IOException e) {
            throw new IllegalArgumentException("Unable to read file content to verify file integrity.");
        }
    }

    private String sanitizeFilename(String filename) {
        if (filename == null) return "file";
        return filename.replaceAll("[^a-zA-Z0-9._-]", "_");
    }
}
