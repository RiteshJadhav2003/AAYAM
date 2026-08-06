package com.aayam.app.assignment.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class SubmissionDetailResponse {
    private Long submissionId;
    private Long assignmentId;
    private String assignmentTitle;
    private Double maxMarks;
    private Integer studentId;
    private String studentName;
    private String studentEmail;
    private String uploadedFileName;
    private String storedFileName;
    private Long fileSizeBytes;
    private LocalDateTime uploadedAt;
    private LocalDateTime submittedAt;
    private String submissionStatus;

    // Evaluation summary (only returned if evaluated and published or viewed by Admin)
    private EvaluationResponse evaluation;
}
