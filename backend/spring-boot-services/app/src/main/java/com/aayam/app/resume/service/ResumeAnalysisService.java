package com.aayam.app.resume.service;

import com.aayam.app.common.ai.GeminiClient;
import com.aayam.app.common.exception.BadRequestException;
import com.aayam.app.resume.dto.ResumeAnalysisResponseDto;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Service
public class ResumeAnalysisService {

    private static final Logger log = LoggerFactory.getLogger(ResumeAnalysisService.class);
    private static final long MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB limit

    private final PdfTextExtractorService pdfTextExtractorService;
    private final DocxTextExtractorService docxTextExtractorService;
    private final GeminiClient geminiClient;
    private final ObjectMapper objectMapper;

    public ResumeAnalysisService(PdfTextExtractorService pdfTextExtractorService,
                                 DocxTextExtractorService docxTextExtractorService,
                                 GeminiClient geminiClient,
                                 ObjectMapper objectMapper) {
        this.pdfTextExtractorService = pdfTextExtractorService;
        this.docxTextExtractorService = docxTextExtractorService;
        this.geminiClient = geminiClient;
        this.objectMapper = objectMapper;
    }

    /**
     * Processes resume in memory:
     * 1. Validates upload
     * 2. Extracts plain text using PDFBox or Apache POI
     * 3. Sends plain text to Gemini AI with expert recruiter prompt
     * 4. Parses and returns structured JSON analysis DTO
     */
    public ResumeAnalysisResponseDto analyzeResume(MultipartFile file) {
        // 1. File Validation
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Please select a resume file to upload.");
        }

        if (file.getSize() > MAX_FILE_SIZE_BYTES) {
            throw new BadRequestException("File size exceeds the 10 MB limit. Please upload a smaller file.");
        }

        String originalFilename = file.getOriginalFilename();
        if (originalFilename == null) {
            throw new BadRequestException("Invalid file uploaded.");
        }

        String lowerFilename = originalFilename.toLowerCase();
        String extractedText;

        // 2. In-Memory Text Extraction
        if (lowerFilename.endsWith(".pdf")) {
            extractedText = pdfTextExtractorService.extractText(file);
        } else if (lowerFilename.endsWith(".docx")) {
            extractedText = docxTextExtractorService.extractText(file);
        } else {
            throw new BadRequestException("Unsupported file format. Only PDF and DOCX files are allowed.");
        }

        if (extractedText == null || extractedText.trim().length() < 30) {
            throw new BadRequestException("The resume text could not be meaningfully extracted or is too short for analysis.");
        }

        // 3. Construct Gemini Prompt
        String prompt = buildGeminiPrompt(extractedText);

        // 4. Call Gemini AI
        String rawResponse = geminiClient.generate(prompt);

        if (rawResponse == null || rawResponse.isBlank()) {
            log.error("Gemini AI API call returned empty response for resume analysis.");
            throw new BadRequestException("Unable to analyze resume via AI service at this moment. Please verify Gemini configuration or try again shortly.");
        }

        // 5. Clean & Parse JSON
        try {
            String cleanedJson = cleanJsonResponse(rawResponse);
            ResumeAnalysisResponseDto dto = objectMapper.readValue(cleanedJson, ResumeAnalysisResponseDto.class);
            ensureNonNullFields(dto);
            return dto;
        } catch (Exception e) {
            log.error("Failed to parse Gemini response JSON. Raw output: {}", rawResponse, e);
            throw new BadRequestException("Failed to process AI analysis report. Please try analyzing again.");
        }
    }

    private String buildGeminiPrompt(String resumeText) {
        return """
            You are a Senior Technical Recruiter, ATS Expert, HR Manager, Software Engineering Hiring Manager, and Professional Resume Reviewer.
            
            Your task is to analyze the following candidate resume text thoroughly and objectively.
            
            Evaluate the resume across:
            - Technical Skills & Domain Expertise
            - Projects & Real-World Impact
            - Work Experience & Internships
            - Education & Certifications
            - Resume Formatting & Layout structure
            - ATS (Applicant Tracking System) Compatibility
            - Grammar, Professional Tone & Action Verbs
            - Keyword Optimization & Industry Standards
            - Placement Readiness for Product vs Service vs Startup vs FAANG companies
            
            RESUME TEXT TO ANALYZE:
            ---
            %s
            ---
            
            CRITICAL INSTRUCTIONS:
            1. Return strictly valid JSON ONLY.
            2. Do NOT wrap output in markdown code blocks like ```json ... ```.
            3. Do NOT include any intro, outro, preamble, or conversational text outside the JSON object.
            4. Each score must be an integer between 0 and 100.
            
            Return JSON in EXACTLY this structure:
            {
              "overallScore": 85,
              "atsScore": 82,
              "technicalScore": 88,
              "projectScore": 90,
              "skillsScore": 85,
              "resumeFormatting": 80,
              "grammarScore": 92,
              "strengths": [
                "Strong foundational knowledge in Java and Spring Boot",
                "Clear project impact metrics"
              ],
              "weaknesses": [
                "Lacks cloud deployment details (AWS/Docker)",
                "Action verbs could be stronger in experience descriptions"
              ],
              "missingKeywords": [
                "Docker",
                "CI/CD",
                "Microservices Architecture",
                "RESTful APIs"
              ],
              "suggestedSkills": [
                "Docker & Kubernetes",
                "System Design Fundamentals",
                "Unit Testing (JUnit/Mockito)"
              ],
              "projectSuggestions": [
                "Include live deployment links or GitHub repository URLs",
                "Quantify technical accomplishments with measurable metrics (e.g. improved speed by 30%%)"
              ],
              "improvementSuggestions": [
                "Tailor summary section to highlight key developer strengths",
                "Ensure standard bullet points for easier ATS parsing"
              ],
              "summary": "Solid technical candidate with good backend foundation. Adding cloud tools and metrics will significantly boost ATS compliance and senior developer readiness.",
              "companyReadiness": {
                "productBased": "High - Well-aligned with core software development skills.",
                "serviceBased": "Very High - Exceeds entry-level technical standards.",
                "startup": "High - Demonstrates practical project hands-on knowledge.",
                "faangReadiness": "Moderate - Needs deeper data structures, system design, and large-scale architectural projects."
              }
            }
            """.formatted(resumeText);
    }

    private String cleanJsonResponse(String raw) {
        if (raw == null) return "{}";
        String cleaned = raw.trim();
        if (cleaned.startsWith("```")) {
            cleaned = cleaned.replaceAll("^```[a-zA-Z]*\\s*", "");
            cleaned = cleaned.replaceAll("```\\s*$", "");
        }
        return cleaned.trim();
    }

    private void ensureNonNullFields(ResumeAnalysisResponseDto dto) {
        if (dto.getStrengths() == null) dto.setStrengths(List.of());
        if (dto.getWeaknesses() == null) dto.setWeaknesses(List.of());
        if (dto.getMissingKeywords() == null) dto.setMissingKeywords(List.of());
        if (dto.getSuggestedSkills() == null) dto.setSuggestedSkills(List.of());
        if (dto.getProjectSuggestions() == null) dto.setProjectSuggestions(List.of());
        if (dto.getImprovementSuggestions() == null) dto.setImprovementSuggestions(List.of());
        if (dto.getSummary() == null) dto.setSummary("No summary available.");
        if (dto.getCompanyReadiness() == null) {
            dto.setCompanyReadiness(ResumeAnalysisResponseDto.CompanyReadiness.builder()
                    .productBased("Medium")
                    .serviceBased("High")
                    .startup("Medium")
                    .faangReadiness("Needs Improvement")
                    .build());
        }
    }
}
