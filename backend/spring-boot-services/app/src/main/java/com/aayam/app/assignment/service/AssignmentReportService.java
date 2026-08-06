package com.aayam.app.assignment.service;

import com.aayam.app.assignment.dto.AdminReportResponse;
import com.aayam.app.assignment.entity.Assignment;
import com.aayam.app.assignment.entity.AssignmentEvaluation;
import com.aayam.app.assignment.entity.AssignmentSubmission;
import com.aayam.app.assignment.repository.AssignmentEvaluationRepository;
import com.aayam.app.assignment.repository.AssignmentRepository;
import com.aayam.app.assignment.repository.AssignmentSubmissionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
@RequiredArgsConstructor
public class AssignmentReportService {

    private final AssignmentRepository assignmentRepository;
    private final AssignmentSubmissionRepository submissionRepository;
    private final AssignmentEvaluationRepository evaluationRepository;

    @Transactional(readOnly = true)
    public AdminReportResponse getAdminReport() {
        long totalAssignments = assignmentRepository.count();
        long totalStudentsSubmitted = submissionRepository.countDistinctStudentsSubmitted();

        List<AssignmentSubmission> allSubmissions = submissionRepository.findAll();
        long totalSubmitted = allSubmissions.stream()
                .filter(s -> "SUBMITTED".equals(s.getSubmissionStatus()) || "EVALUATED".equals(s.getSubmissionStatus())
                        || "LATE_SUBMISSION".equals(s.getSubmissionStatus()) || "PENDING_EVALUATION".equals(s.getSubmissionStatus()))
                .count();

        long pendingEvaluation = submissionRepository.countBySubmissionStatus("PENDING_EVALUATION");
        long aiEvaluationPending = submissionRepository.countBySubmissionStatus("AI_EVALUATION_IN_PROGRESS");
        long missedDeadline = submissionRepository.countBySubmissionStatus("MISSED_DEADLINE");

        List<AssignmentEvaluation> publishedEvals = evaluationRepository.findByEvaluationStatus("PUBLISHED");

        DoubleSummaryStatistics stats = publishedEvals.stream()
                .mapToDouble(e -> e.getFinalMarks() != null ? e.getFinalMarks() : 0.0)
                .summaryStatistics();

        Double avgScore = stats.getCount() > 0 ? round(stats.getAverage()) : 0.0;
        Double highestScore = stats.getCount() > 0 ? round(stats.getMax()) : 0.0;
        Double lowestScore = stats.getCount() > 0 ? round(stats.getMin()) : 0.0;

        List<Assignment> assignments = assignmentRepository.findAll();
        List<AdminReportResponse.AssignmentStat> assignmentStats = new ArrayList<>();

        for (Assignment a : assignments) {
            List<AssignmentSubmission> subs = submissionRepository.findByAssignment_AssignmentId(a.getAssignmentId());
            long subCount = subs.stream()
                    .filter(s -> "SUBMITTED".equals(s.getSubmissionStatus()) || "EVALUATED".equals(s.getSubmissionStatus())
                            || "LATE_SUBMISSION".equals(s.getSubmissionStatus()) || "PENDING_EVALUATION".equals(s.getSubmissionStatus()))
                    .count();

            List<AssignmentEvaluation> evals = subs.stream()
                    .map(s -> evaluationRepository.findBySubmission_SubmissionId(s.getSubmissionId()))
                    .filter(Optional::isPresent)
                    .map(Optional::get)
                    .filter(e -> "PUBLISHED".equals(e.getEvaluationStatus()))
                    .toList();

            double assignmentAvg = evals.stream()
                    .mapToDouble(e -> e.getFinalMarks() != null ? e.getFinalMarks() : 0.0)
                    .average()
                    .orElse(0.0);

            assignmentStats.add(AdminReportResponse.AssignmentStat.builder()
                    .assignmentId(a.getAssignmentId())
                    .title(a.getTitle())
                    .subject(a.getSubject())
                    .maxMarks(a.getMaxMarks())
                    .totalSubmissions(subCount)
                    .evaluatedCount(evals.size())
                    .averageMarks(round(assignmentAvg))
                    .build());
        }

        return AdminReportResponse.builder()
                .totalAssignments(totalAssignments)
                .totalStudentsSubmitted(totalStudentsSubmitted)
                .totalSubmitted(totalSubmitted)
                .pendingEvaluation(pendingEvaluation)
                .aiEvaluationPending(aiEvaluationPending)
                .missedDeadline(missedDeadline)
                .averageScore(avgScore)
                .highestScore(highestScore)
                .lowestScore(lowestScore)
                .assignmentStats(assignmentStats)
                .build();
    }

    private double round(double val) {
        return Math.round(val * 100.0) / 100.0;
    }
}
