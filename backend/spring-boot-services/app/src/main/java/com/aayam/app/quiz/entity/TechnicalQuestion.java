package com.aayam.app.quiz.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "technicalquestions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TechnicalQuestion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "Id")
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "TechnicalQuizId", nullable = false)
    @JsonIgnore
    private TechnicalQuiz quiz;

    @Column(name = "QuestionText", nullable = false, length = 500)
    private String questionText;

    @Column(name = "QuestionType", nullable = false, columnDefinition = "LONGTEXT")
    private String questionType;

    @Column(name = "Options", nullable = false, columnDefinition = "LONGTEXT")
    private String options;

    // Index into the parsed `options` array marking the correct choice -
    // matches TechnicalQuestionsManager.jsx's radio-button correctOption field.
    // @JsonIgnore because GET /api/quizzes/technical/{id} is a PUBLIC,
    // unauthenticated endpoint (students load it to take the quiz) - the
    // admin question manager gets this value through TechnicalQuestionResponseDto
    // instead, via the separately-secured /api/admin/technical-questions/** routes.
    @JsonIgnore
    @Column(name = "CorrectOptionIndex")
    private Integer correctOptionIndex;
}