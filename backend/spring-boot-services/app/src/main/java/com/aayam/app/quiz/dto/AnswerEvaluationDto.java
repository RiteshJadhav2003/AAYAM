package com.aayam.app.quiz.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AnswerEvaluationDto {
    private Integer questionId;
    private String questionText;
    private String submittedAnswer;
    private String correctAnswer;
    private boolean isCorrect; // Frontend uses this: true -> GREEN, false -> RED
}
