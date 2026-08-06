package com.aayam.app.assignment.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class LeaderboardItemResponse {
    private Integer rank;
    private Integer studentId;
    private String studentName;
    private String studentEmail;
    private Double totalMarks;
    private Double totalMaxMarks;
    private Double percentage;
    private Long assignmentsEvaluated;
}
