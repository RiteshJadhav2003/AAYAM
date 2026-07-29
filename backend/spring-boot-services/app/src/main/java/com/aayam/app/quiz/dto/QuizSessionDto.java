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
public class QuizSessionDto {
    private Integer id;
    private Integer aptitudeQuizId;
    private Integer technicalQuizId;
    private Integer userId;
    private LocalDateTime startedAt;
    private String status;
}
