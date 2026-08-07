package com.aayam.app.coding.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CodingContestDto {
    private Integer id;
    private String title;
    private String description;
    private String imageUrl;
    private Integer durationInMinutes;
    private Integer totalQuestionsAllowed;
    private Boolean isActive;
    private LocalDateTime createdAt;
}
