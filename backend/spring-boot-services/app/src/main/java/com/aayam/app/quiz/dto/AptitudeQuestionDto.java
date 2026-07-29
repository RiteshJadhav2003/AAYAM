package com.aayam.app.quiz.dto;

import lombok.Data;

// Matches the payload built in AptitudeQuestionManager.jsx:
// { aptitudeQuizId, questionText, questionType, options: "<json string>" }
@Data
public class AptitudeQuestionDto {
    private Integer aptitudeQuizId;
    private String questionText;
    private String questionType;
    private String options;
}
