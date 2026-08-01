package com.aayam.app.quiz.dto;

import lombok.Data;
import java.util.List;

// Matches the payload built in AptitudeQuestionManager.jsx - same shape as
// TechnicalQuestionDto: { quizId, question, options: [plain strings], correctOption: <index> }
@Data
public class AptitudeQuestionDto {
    private Integer quizId;
    private String question;
    private List<String> options;
    private Integer correctOption;
}
