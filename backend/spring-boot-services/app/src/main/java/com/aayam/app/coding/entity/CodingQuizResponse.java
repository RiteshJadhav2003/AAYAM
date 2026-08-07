package com.aayam.app.coding.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "codingquizresponses")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CodingQuizResponse {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "Id")
    private Integer id;

    @Column(name = "CodingContestId", nullable = false)
    private Integer codingContestId;

    @Column(name = "UserId", nullable = false)
    private Integer userId;

    @Column(name = "StartedAt", nullable = false)
    private LocalDateTime startedAt;

    @Column(name = "SubmittedAt")
    private LocalDateTime submittedAt;

    @Column(name = "SubmissionsJson", nullable = false, columnDefinition = "LONGTEXT")
    private String submissionsJson; // Stores JSON map/list of submitted code per question

    @Column(name = "GeminiAnalysis", nullable = false, columnDefinition = "LONGTEXT")
    private String geminiAnalysis; // JSON-serialized report of scores and AI reviews

    @Column(name = "Status", nullable = false, columnDefinition = "LONGTEXT")
    private String status; // InProgress, Submitted, Expired

    @Column(name = "TotalScore")
    private Double totalScore;

    @Column(name = "MaxScore")
    private Double maxScore;
}
