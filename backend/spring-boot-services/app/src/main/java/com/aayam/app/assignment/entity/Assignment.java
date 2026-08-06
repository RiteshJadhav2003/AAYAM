package com.aayam.app.assignment.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "assignments")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Assignment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "assignment_id")
    private Long assignmentId;

    @Column(name = "title", nullable = false)
    private String title;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "subject")
    private String subject;

    @Column(name = "instructions", columnDefinition = "TEXT")
    private String instructions;

    @Column(name = "max_marks", nullable = false)
    private Double maxMarks;

    @Column(name = "deadline", nullable = false)
    private LocalDateTime deadline;

    @Column(name = "allowed_file_types")
    private String allowedFileTypes; // e.g. "PDF,DOC,DOCX,ZIP,PPT,PPTX"

    @Column(name = "max_file_size")
    private Long maxFileSize; // in bytes (e.g. 10485760 for 10MB)

    @Column(name = "status", nullable = false)
    private String status; // "ACTIVE", "INACTIVE"

    @Column(name = "allow_late_submission")
    private Boolean allowLateSubmission;

    @Column(name = "allow_resubmission")
    private Boolean allowResubmission;

    @Column(name = "created_by")
    private String createdBy;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        if (this.status == null) {
            this.status = "ACTIVE";
        }
        if (this.allowedFileTypes == null) {
            this.allowedFileTypes = "PDF,DOC,DOCX,ZIP,PPT,PPTX";
        }
        if (this.maxFileSize == null) {
            this.maxFileSize = 10485760L; // 10 MB default
        }
        if (this.allowLateSubmission == null) {
            this.allowLateSubmission = false;
        }
        if (this.allowResubmission == null) {
            this.allowResubmission = false;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
