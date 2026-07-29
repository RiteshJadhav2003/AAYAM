package com.aayam.app.quiz.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

// Mirrors the anonymous projection the .NET StudentBehavioralQuizController /
// AdminBehavioralQuizController return for history rows - joins in quizTitle
// (+ imageUrl for the student hub cards) and studentName instead of leaving
// the frontend to resolve bare ids.
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QuizHistoryItemDto {
    private Integer id;
    private Integer quizId;
    private String quizTitle;
    private String imageUrl;
    private Integer userId;
    private String studentName;
    private LocalDateTime startedAt;
    private LocalDateTime submittedAt;
    private String status;
    private String analysis; // geminiAnalysis (Aptitude) or serialized QuizEvaluationResultDto (Technical)
}
