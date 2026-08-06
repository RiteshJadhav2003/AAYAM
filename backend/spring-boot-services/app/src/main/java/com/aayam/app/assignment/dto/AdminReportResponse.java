package com.aayam.app.assignment.dto;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class AdminReportResponse {
    private long totalAssignments;
    private long totalStudentsSubmitted;
    private long totalSubmitted;
    private long pendingEvaluation;
    private long aiEvaluationPending;
    private long missedDeadline;
    private Double averageScore;
    private Double highestScore;
    private Double lowestScore;
    private List<AssignmentStat> assignmentStats;

    @Data
    @Builder
    public static class AssignmentStat {
        private Long assignmentId;
        private String title;
        private String subject;
        private Double maxMarks;
        private long totalSubmissions;
        private long evaluatedCount;
        private Double averageMarks;
    }
}
