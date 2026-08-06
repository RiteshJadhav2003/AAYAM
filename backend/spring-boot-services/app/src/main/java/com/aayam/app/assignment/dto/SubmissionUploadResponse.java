package com.aayam.app.assignment.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class SubmissionUploadResponse {
    private Long submissionId;
    private Long assignmentId;
    private String uploadedFileName;
    private Long fileSizeBytes;
    private LocalDateTime uploadedAt;
    private String submissionStatus;
    private String message;
}
