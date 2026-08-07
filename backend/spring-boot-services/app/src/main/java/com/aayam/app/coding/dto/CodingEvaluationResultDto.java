package com.aayam.app.coding.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CodingEvaluationResultDto {
    private int totalQuestions;
    private double totalScore;
    private double maxScore;
    private double scorePercentage;
    private double accuracyPercentage;
    private List<CodingQuestionEvaluationDto> evaluations;
}
