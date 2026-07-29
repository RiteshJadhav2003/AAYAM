package com.aayam.app.quiz.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QuizResponseDto {
    private Integer responseId;
    private Integer quizId;
    private Integer userId;
    private LocalDateTime startedAt;
    private LocalDateTime submittedAt;
    private String geminiAnalysis;
    private String status;
}