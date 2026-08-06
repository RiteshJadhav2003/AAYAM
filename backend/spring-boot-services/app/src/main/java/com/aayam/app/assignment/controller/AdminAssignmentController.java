package com.aayam.app.assignment.controller;

import com.aayam.app.assignment.dto.*;
import com.aayam.app.assignment.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/assignments")
@RequiredArgsConstructor
public class AdminAssignmentController {

    private final AssignmentService assignmentService;
    private final AssignmentSubmissionService submissionService;
    private final AssignmentAiEvaluationService aiEvaluationService;
    private final AssignmentEvaluationService evaluationService;
    private final AssignmentReportService reportService;
    private final AssignmentLeaderboardService leaderboardService;

    @PostMapping
    public ResponseEntity<AssignmentResponse> createAssignment(@RequestBody AssignmentCreateRequest req, Authentication auth) {
        String adminUser = auth != null ? auth.getName() : "Admin";
        AssignmentResponse response = assignmentService.createAssignment(req, adminUser);
        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<List<AssignmentResponse>> getAllAssignments(
            @RequestParam(required = false) String subject,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status) {
        List<AssignmentResponse> list = assignmentService.getAllAssignmentsForAdmin(subject, search, status);
        return ResponseEntity.ok(list);
    }

    @GetMapping("/{id}")
    public ResponseEntity<AssignmentResponse> getAssignmentById(@PathVariable Long id) {
        AssignmentResponse response = assignmentService.getAssignmentById(id, null);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<AssignmentResponse> updateAssignment(@PathVariable Long id, @RequestBody AssignmentUpdateRequest req) {
        AssignmentResponse response = assignmentService.updateAssignment(id, req);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteAssignment(@PathVariable Long id) {
        assignmentService.deleteAssignment(id);
        return ResponseEntity.ok(Map.of("success", true, "message", "Assignment deleted successfully"));
    }

    @GetMapping("/submissions")
    public ResponseEntity<List<SubmissionDetailResponse>> getSubmissions(
            @RequestParam(required = false) Long assignmentId,
            @RequestParam(required = false) String status) {
        List<SubmissionDetailResponse> submissions = submissionService.getSubmissionsForAdmin(assignmentId, status);
        return ResponseEntity.ok(submissions);
    }

    @GetMapping("/submissions/{submissionId}")
    public ResponseEntity<SubmissionDetailResponse> getSubmissionById(@PathVariable Long submissionId) {
        SubmissionDetailResponse detail = submissionService.getSubmissionByIdForAdmin(submissionId);
        return ResponseEntity.ok(detail);
    }

    @PostMapping("/submissions/{submissionId}/ai-evaluate")
    public ResponseEntity<Map<String, Object>> triggerAiEvaluation(@PathVariable Long submissionId) {
        aiEvaluationService.evaluateSubmissionWithAi(submissionId);
        return ResponseEntity.ok(Map.of("success", true, "message", "AI evaluation triggered successfully"));
    }

    @PostMapping("/submissions/{submissionId}/evaluate")
    public ResponseEntity<EvaluationResponse> evaluateOrOverrideSubmission(
            @PathVariable Long submissionId,
            @RequestBody EvaluationRequest req,
            Authentication auth) {
        String evaluator = auth != null ? auth.getName() : "Teacher/Admin";
        EvaluationResponse eval = evaluationService.evaluateOrOverrideSubmission(submissionId, req, evaluator);
        return ResponseEntity.ok(eval);
    }

    @GetMapping("/reports")
    public ResponseEntity<AdminReportResponse> getReports() {
        AdminReportResponse report = reportService.getAdminReport();
        return ResponseEntity.ok(report);
    }

    @GetMapping("/leaderboard")
    public ResponseEntity<List<LeaderboardItemResponse>> getLeaderboard() {
        List<LeaderboardItemResponse> leaderboard = leaderboardService.getLeaderboard();
        return ResponseEntity.ok(leaderboard);
    }
}
