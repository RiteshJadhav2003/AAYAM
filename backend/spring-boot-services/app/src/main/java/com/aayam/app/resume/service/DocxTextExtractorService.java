package com.aayam.app.resume.service;

import com.aayam.app.common.exception.BadRequestException;
import org.apache.poi.xwpf.extractor.XWPFWordExtractor;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;

@Service
public class DocxTextExtractorService {

    private static final Logger log = LoggerFactory.getLogger(DocxTextExtractorService.class);

    /**
     * Extracts text from DOCX file using Apache POI.
     * Everything is processed in-memory.
     *
     * @param file MultipartFile containing DOCX stream
     * @return Extracted raw plain text
     */
    public String extractText(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Uploaded DOCX file is empty or missing.");
        }

        try (InputStream inputStream = file.getInputStream();
             XWPFDocument document = new XWPFDocument(inputStream);
             XWPFWordExtractor extractor = new XWPFWordExtractor(document)) {

            String extractedText = extractor.getText();

            if (extractedText == null || extractedText.trim().isEmpty()) {
                log.warn("Extracted text from DOCX is empty: {}", file.getOriginalFilename());
                throw new BadRequestException("Could not extract any text from the DOCX file. The file may be empty.");
            }

            log.info("Successfully extracted {} characters from DOCX file: {}", extractedText.length(), file.getOriginalFilename());
            return extractedText.trim();

        } catch (BadRequestException e) {
            throw e;
        } catch (Exception e) {
            log.error("Failed to parse DOCX file: {}", file.getOriginalFilename(), e);
            throw new BadRequestException("Invalid or corrupted DOCX file. Please upload a valid Word document.");
        }
    }
}
