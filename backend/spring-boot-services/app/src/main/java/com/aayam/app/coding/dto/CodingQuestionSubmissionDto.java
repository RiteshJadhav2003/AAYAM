package com.aayam.app.coding.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CodingQuestionSubmissionDto {
    private Integer questionId;
    private String submittedCode;
    private String language;
}
