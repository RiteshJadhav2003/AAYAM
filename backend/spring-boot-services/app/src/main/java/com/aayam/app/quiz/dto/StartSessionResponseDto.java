package com.aayam.app.quiz.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

// Matches what AptitudeQuizTake.jsx / QuizTake.jsx already expect:
// sessionRes.data.session.id and sessionRes.data.remainingSeconds
// (same shape StartQuiz() returns on the .NET Behavioral controller).
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StartSessionResponseDto {
    private QuizSessionDto session;
    private long remainingSeconds;
}
