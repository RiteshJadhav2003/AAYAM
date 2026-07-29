package com.aayam.app.quiz.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QuizEvaluationResultDto {
    private Integer totalQuestions;
    private Integer correctCount;
    private Double scorePercentage;
    private List<AnswerEvaluationDto> evaluations;
}
