package com.aayam.app.assignment.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class AssignmentUpdateRequest {
    private String title;
    private String description;
    private String subject;
    private String instructions;
    private Double maxMarks;
    private LocalDateTime deadline;
    private String allowedFileTypes;
    private Long maxFileSize;
    private String status;
    private Boolean allowLateSubmission;
    private Boolean allowResubmission;
}
