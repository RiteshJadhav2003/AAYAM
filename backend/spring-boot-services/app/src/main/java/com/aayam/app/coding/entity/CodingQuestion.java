package com.aayam.app.coding.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "codingquestions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CodingQuestion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "Id")
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "CodingContestId", nullable = false)
    @JsonIgnore
    private CodingContest contest;

    @Column(name = "Title", nullable = false, length = 200)
    private String title;

    @Column(name = "ProblemStatement", nullable = false, columnDefinition = "LONGTEXT")
    private String problemStatement;

    @Column(name = "SampleInput", columnDefinition = "LONGTEXT")
    private String sampleInput;

    @Column(name = "SampleOutput", columnDefinition = "LONGTEXT")
    private String sampleOutput;

    @Column(name = "Constraints", columnDefinition = "LONGTEXT")
    private String constraints;

    @Column(name = "Difficulty", length = 50)
    private String difficulty; // e.g. "Easy", "Medium", "Hard"

    @Column(name = "Marks", nullable = false)
    @Builder.Default
    private Integer marks = 10;
}
