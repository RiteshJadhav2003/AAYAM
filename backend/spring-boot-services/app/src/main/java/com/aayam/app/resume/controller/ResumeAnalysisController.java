package com.aayam.app.resume.controller;

import com.aayam.app.resume.dto.ResumeAnalysisResponseDto;
import com.aayam.app.resume.service.ResumeAnalysisService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/resume")
public class ResumeAnalysisController {

    private static final Logger log = LoggerFactory.getLogger(ResumeAnalysisController.class);
    private final ResumeAnalysisService resumeAnalysisService;

    public ResumeAnalysisController(ResumeAnalysisService resumeAnalysisService) {
        this.resumeAnalysisService = resumeAnalysisService;
    }

    /**
     * Accepts a resume file (PDF or DOCX), extracts plain text, passes text to Gemini AI,
     * and returns structured analysis in memory without writing to database.
     */
    @PostMapping(value = "/analyze", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ResumeAnalysisResponseDto> analyzeResume(
            @RequestParam("resume") MultipartFile resume) {
        
        log.info("Received resume analysis request for file: {}", 
                resume != null ? resume.getOriginalFilename() : "null");

        ResumeAnalysisResponseDto result = resumeAnalysisService.analyzeResume(resume);
        return ResponseEntity.ok(result);
    }
}
