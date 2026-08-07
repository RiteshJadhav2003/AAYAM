package com.aayam.app.coding.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CodingQuestionEvaluationDto {
    private Integer questionId;
    private String questionTitle;
    private String submittedCode;
    private String language;
    private double score;
    private double maxScore;
    private String status; // "Correct", "Partial", "Incorrect", "Empty"
    private String description; // One-sentence description
    private boolean syntaxValid;
    private String logicStatus;
    private String feedback;
}
