package com.aayam.app.quiz.dto;

import lombok.*;

// Matches the create/update payload built in AptitudeQuizGrid.jsx / TechnicalQuizGrid.jsx.
// NOTE: the field used to be called `coverImageUri`, but neither admin grid
// ever sends that key - they both send `imageUrl` - so it silently landed as
// null on every save. Renamed to match what's actually sent.
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QuizAdminDto {
    // Only populated when the id travels inside the body instead of the URL
    // (TechnicalQuizGrid.jsx does this for PUT /api/quizzes/technical).
    private Integer id;
    private String title;
    private String description;
    private String imageUrl;
    private Integer durationInMinutes;
    private Integer totalQuestionsAllowed;
    private Boolean isActive;
}
