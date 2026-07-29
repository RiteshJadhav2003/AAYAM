package com.aayam.app.quiz.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "technicalquizzes")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TechnicalQuiz {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "Id")
    private Integer id;

    @Column(name = "Title", nullable = false, length = 100, unique = true)
    private String title;

    @Column(name = "Description", nullable = false, length = 1000)
    private String description;

    @Column(name = "ImageUrl", columnDefinition = "LONGTEXT")
    private String imageUrl;

    @Column(name = "DurationInMinutes", nullable = false)
    private Integer durationInMinutes;

    @Column(name = "TotalQuestionsAllowed", nullable = false)
    private Integer totalQuestionsAllowed;

    @Column(name = "IsActive", nullable = false)
    private Boolean isActive;

    @Column(name = "CreatedAt", nullable = false)
    private LocalDateTime createdAt;

    @OneToMany(mappedBy = "quiz", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<TechnicalQuestion> questions = new ArrayList<>();
}