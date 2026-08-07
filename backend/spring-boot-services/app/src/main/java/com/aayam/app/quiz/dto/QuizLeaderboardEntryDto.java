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
public class QuizLeaderboardEntryDto {
    private Integer rank;
    private Integer userId;
    private String userName;
    private String userEmail;
    private Double bestScorePercentage;
    private Integer correctCount;
    private Integer totalQuestions;
    private Integer testsAttempted;
    private String category;
    private LocalDateTime lastSubmittedAt;
}
