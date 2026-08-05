package com.aayam.app.resume.service;

import com.aayam.app.common.exception.BadRequestException;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;

@Service
public class PdfTextExtractorService {

    private static final Logger log = LoggerFactory.getLogger(PdfTextExtractorService.class);

    /**
     * Extracts complete text from a PDF file using Apache PDFBox.
     * Everything is processed in-memory.
     *
     * @param file MultipartFile containing PDF stream
     * @return Extracted raw plain text
     */
    public String extractText(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Uploaded PDF file is empty or missing.");
        }

        try (InputStream inputStream = file.getInputStream();
             PDDocument document = PDDocument.load(inputStream)) {

            if (document.isEncrypted()) {
                log.warn("Attempted to upload a password-protected PDF: {}", file.getOriginalFilename());
                throw new BadRequestException("The uploaded PDF is password protected or encrypted. Please remove password protection and try again.");
            }

            PDFTextStripper textStripper = new PDFTextStripper();
            textStripper.setSortByPosition(true); // Preserve visual layout / line order
            String extractedText = textStripper.getText(document);

            if (extractedText == null || extractedText.trim().isEmpty()) {
                log.warn("Extracted text from PDF is empty: {}", file.getOriginalFilename());
                throw new BadRequestException("Could not extract any text from the PDF. The file may contain only scanned images or unreadable formatting.");
            }

            log.info("Successfully extracted {} characters from PDF file: {}", extractedText.length(), file.getOriginalFilename());
            return extractedText.trim();

        } catch (BadRequestException e) {
            throw e;
        } catch (Exception e) {
            log.error("Failed to parse PDF file: {}", file.getOriginalFilename(), e);
            throw new BadRequestException("Invalid or corrupted PDF file. Please upload a valid PDF document.");
        }
    }
}
