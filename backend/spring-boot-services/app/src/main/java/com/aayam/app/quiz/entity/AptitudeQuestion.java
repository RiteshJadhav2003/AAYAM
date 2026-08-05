package com.aayam.app.quiz.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "aptitudequestions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AptitudeQuestion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "Id")
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "AptitudeQuizId", nullable = false)
    @JsonIgnore
    private AptitudeQuiz quiz;

    @Column(name = "QuestionText", nullable = false, length = 500)
    private String questionText;

    @Column(name = "QuestionType", nullable = false, columnDefinition = "LONGTEXT")
    private String questionType;

    @Column(name = "Options", nullable = false, columnDefinition = "LONGTEXT")
    private String options;

    // Index into the parsed `options` array marking the correct choice -
    // matches AptitudeQuestionManager.jsx's radio-button correctOption field
    // (same pattern as TechnicalQuestion.correctOptionIndex).
    // @JsonIgnore because GET /api/quizzes/aptitude/{id} is a PUBLIC,
    // unauthenticated endpoint (students load it to take the quiz) - the
    // admin question manager gets this value through AptitudeQuestionResponseDto
    // instead, via the separately-secured /api/admin/aptitude-questions/** routes.
    @JsonIgnore
    @Column(name = "CorrectOptionIndex")
    private Integer correctOptionIndex;
}