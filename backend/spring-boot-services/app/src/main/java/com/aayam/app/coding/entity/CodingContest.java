package com.aayam.app.coding.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "codingcontests")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CodingContest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "Id")
    private Integer id;

    @Column(name = "Title", nullable = false, length = 150, unique = true)
    private String title;

    @Column(name = "Description", nullable = false, columnDefinition = "LONGTEXT")
    private String description;

    @Column(name = "ImageUrl", columnDefinition = "LONGTEXT")
    private String imageUrl;

    @Column(name = "DurationInMinutes", nullable = false)
    private Integer durationInMinutes;

    @Column(name = "TotalQuestionsAllowed", nullable = false)
    private Integer totalQuestionsAllowed; // Max 5 questions allowed

    @Column(name = "IsActive", nullable = false)
    private Boolean isActive;

    @Column(name = "CreatedAt", nullable = false)
    private LocalDateTime createdAt;

    @OneToMany(mappedBy = "contest", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<CodingQuestion> questions = new ArrayList<>();
}
