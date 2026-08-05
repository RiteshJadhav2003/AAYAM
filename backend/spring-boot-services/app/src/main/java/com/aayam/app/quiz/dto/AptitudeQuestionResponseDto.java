package com.aayam.app.quiz.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

// Reshapes AptitudeQuestion back into the exact fields
// AptitudeQuestionManager.jsx renders: q.question, q.options[], q.correctOption
// (same pattern as TechnicalQuestionResponseDto)
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AptitudeQuestionResponseDto {
    private Integer id;
    private String question;
    private List<String> options;
    private Integer correctOption;
}
