package com.aayam.app.assignment.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class EvaluationResponse {
    private Long evaluationId;
    private Double aiMarks;
    private Double finalMarks;
    private Double percentage;
    private String aiFeedback;
    private String teacherFeedback;
    private String strengths;
    private String weaknesses;
    private String improvementSuggestions;
    private Double confidenceScore;
    private String evaluatorId;
    private LocalDateTime evaluatedAt;
    private String evaluationStatus; // DRAFT, PUBLISHED
}
