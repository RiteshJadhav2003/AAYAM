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
}