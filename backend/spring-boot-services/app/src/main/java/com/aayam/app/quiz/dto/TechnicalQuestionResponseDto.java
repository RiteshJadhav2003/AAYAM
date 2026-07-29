package com.aayam.app.quiz.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

// Reshapes TechnicalQuestion back into the exact fields
// TechnicalQuestionsManager.jsx renders: q.question, q.options[], q.correctOption
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TechnicalQuestionResponseDto {
    private Integer id;
    private String question;
    private List<String> options;
    private Integer correctOption;
}
