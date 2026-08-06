package com.aayam.app.assignment.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class AssignmentResponse {
    private Long assignmentId;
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
    private String createdBy;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Student contextual status fields (if requested by student)
    private String studentSubmissionStatus;
    private Long remainingSeconds;
    private Boolean isDeadlineExpired;
    private SubmissionDetailResponse studentSubmission;
}
