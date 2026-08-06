package com.aayam.app.assignment.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class AssignmentCreateRequest {
    private String title;
    private String description;
    private String subject;
    private String instructions;
    private Double maxMarks;
    private LocalDateTime deadline;
    private String allowedFileTypes;
    private Long maxFileSize;
    private String status; // "ACTIVE" or "INACTIVE"
    private Boolean allowLateSubmission;
    private Boolean allowResubmission;
}
