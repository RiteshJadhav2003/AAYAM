package com.aayam.app.coding.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CodingQuestionDto {
    private Integer id;
    private Integer contestId;
    private String title;
    private String problemStatement;
    private String sampleInput;
    private String sampleOutput;
    private String constraints;
    private String difficulty;
    private Integer marks;
}
