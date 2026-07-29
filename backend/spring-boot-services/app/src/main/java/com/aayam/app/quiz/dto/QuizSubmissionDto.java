package com.aayam.app.quiz.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QuizSubmissionDto {
    private Integer quizId;
    private Integer userId;
    // Key: Question ID (or index), Value: Selected Option / Text Answer
    private Map<String, String> answers;
}