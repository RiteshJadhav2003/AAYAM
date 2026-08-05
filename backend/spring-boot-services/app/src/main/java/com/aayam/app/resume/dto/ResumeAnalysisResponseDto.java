package com.aayam.app.resume.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ResumeAnalysisResponseDto {

    private int overallScore;
    private int atsScore;
    private int technicalScore;
    private int projectScore;
    private int skillsScore;
    private int resumeFormatting;
    private int grammarScore;

    private List<String> strengths;
    private List<String> weaknesses;
    private List<String> missingKeywords;
    private List<String> suggestedSkills;
    private List<String> projectSuggestions;
    private List<String> improvementSuggestions;

    private String summary;
    private CompanyReadiness companyReadiness;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CompanyReadiness {
        private String productBased;
        private String serviceBased;
        private String startup;
        private String faangReadiness;
    }
}
