package com.aayam.app.quiz.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "technicalquizresponses")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TechnicalQuizResponse {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "Id")
    private Integer id;

    @Column(name = "TechnicalQuizId", nullable = false)
    private Integer technicalQuizId;

    @Column(name = "UserId", nullable = false)
    private Integer userId;

    @Column(name = "StartedAt", nullable = false)
    private LocalDateTime startedAt;

    @Column(name = "SubmittedAt")
    private LocalDateTime submittedAt;

    @Column(name = "AnswersJson", nullable = false, columnDefinition = "LONGTEXT")
    private String answersJson;

    @Column(name = "GeminiAnalysis", nullable = false, columnDefinition = "LONGTEXT")
    private String geminiAnalysis;

    @Column(name = "Status", nullable = false, columnDefinition = "LONGTEXT")
    private String status;
}