package com.aayam.app.assignment.controller;

import com.aayam.app.assignment.dto.*;
import com.aayam.app.assignment.service.AssignmentAiEvaluationService;
import com.aayam.app.assignment.service.AssignmentLeaderboardService;
import com.aayam.app.assignment.service.AssignmentService;
import com.aayam.app.assignment.service.AssignmentSubmissionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/student/assignments")
@RequiredArgsConstructor
public class StudentAssignmentController {

    private final AssignmentService assignmentService;
    private final AssignmentSubmissionService submissionService;
    private final AssignmentAiEvaluationService aiEvaluationService;
    private final AssignmentLeaderboardService leaderboardService;
    private final com.aayam.app.assignment.service.AssignmentNotificationService notificationService;

    @GetMapping
    public ResponseEntity<List<AssignmentResponse>> getActiveAssignments(
            @RequestParam(required = false) String subject,
            @RequestParam(required = false) String search,
            Authentication auth) {
        Integer studentId = extractStudentId(auth);
        List<AssignmentResponse> assignments = assignmentService.getActiveAssignmentsForStudent(studentId, subject, search);
        return ResponseEntity.ok(assignments);
    }

    @GetMapping("/{id}")
    public ResponseEntity<AssignmentResponse> getAssignmentById(@PathVariable Long id, Authentication auth) {
        Integer studentId = extractStudentId(auth);
        AssignmentResponse response = assignmentService.getAssignmentById(id, studentId);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/upload")
    public ResponseEntity<SubmissionUploadResponse> uploadFile(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file,
            Authentication auth) throws IOException {
        Integer studentId = extractStudentId(auth);
        SubmissionUploadResponse response = submissionService.uploadAssignmentFile(id, studentId, file);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/submit")
    public ResponseEntity<SubmissionDetailResponse> finalizeSubmit(@PathVariable Long id, Authentication auth) {
        Integer studentId = extractStudentId(auth);
        SubmissionDetailResponse response = submissionService.finalizeSubmission(id, studentId);

        // Async/Background trigger for AI evaluation right after submission
        new Thread(() -> {
            try {
                aiEvaluationService.evaluateSubmissionWithAi(response.getSubmissionId());
            } catch (Exception e) {
                // Log and swallow error so student submission is never failed by AI timeout
            }
        }).start();

        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}/submission")
    public ResponseEntity<SubmissionDetailResponse> getMySubmission(@PathVariable Long id, Authentication auth) {
        Integer studentId = extractStudentId(auth);
        SubmissionDetailResponse submission = submissionService.getStudentSubmission(id, studentId);
        if (submission == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(submission);
    }

    @GetMapping("/history")
    public ResponseEntity<List<SubmissionDetailResponse>> getMyHistory(Authentication auth) {
        Integer studentId = extractStudentId(auth);
        List<SubmissionDetailResponse> history = submissionService.getStudentSubmissionHistory(studentId);
        return ResponseEntity.ok(history);
    }

    @GetMapping("/notifications")
    public ResponseEntity<List<com.aayam.app.assignment.entity.AssignmentNotification>> getNotifications(Authentication auth) {
        Integer studentId = extractStudentId(auth);
        return ResponseEntity.ok(notificationService.getUserNotifications(studentId));
    }

    @PutMapping("/notifications/{notificationId}/read")
    public ResponseEntity<Map<String, Object>> markNotificationRead(@PathVariable Long notificationId) {
        notificationService.markAsRead(notificationId);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @PutMapping("/notifications/read-all")
    public ResponseEntity<Map<String, Object>> markAllNotificationsRead(Authentication auth) {
        Integer studentId = extractStudentId(auth);
        notificationService.markAllAsRead(studentId);
        return ResponseEntity.ok(Map.of("success", true));
    }

    private Integer extractStudentId(Authentication auth) {
        if (auth == null || auth.getName() == null) {
            throw new IllegalStateException("User authentication required");
        }
        try {
            return Integer.parseInt(auth.getName());
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException("Invalid student ID format in security token: " + auth.getName());
        }
    }
}
