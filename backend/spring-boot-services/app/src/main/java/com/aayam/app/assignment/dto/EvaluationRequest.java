package com.aayam.app.assignment.dto;

import lombok.Data;

@Data
public class EvaluationRequest {
    private Double finalMarks;
    private String teacherFeedback;
    private Boolean publish; // true to publish, false to save draft
}
