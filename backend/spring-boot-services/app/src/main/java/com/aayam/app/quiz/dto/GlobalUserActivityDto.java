package com.aayam.app.quiz.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

// Matches the .NET AdminBehavioralQuizController's GetGlobalUsers() shape: { id, name, email }
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GlobalUserActivityDto {
    private Integer id;
    private String name;
    private String email;
}
