package com.aayam.app.common.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

/**
 * Same integration as .NET's CallGeminiStudioApi() in
 * StudentBehavioralQuizController.cs, ported to Java: same endpoint shape,
 * same request/response parsing, same markdown-code-fence stripping. Uses
 * its own Gemini config (application.yml's `gemini.*`) rather than sharing
 * .NET's process - the two services don't share config files, only the
 * database - but both point at the same underlying Gemini project/key.
 */
@Component
public class GeminiClient {

    private static final Logger log = LoggerFactory.getLogger(GeminiClient.class);

    @Value("${gemini.api-key:}")
    private String apiKey;

    @Value("${gemini.model:gemini-3.1-flash-lite}")
    private String model;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    public boolean isConfigured() {
        return apiKey != null && !apiKey.isBlank();
    }

    /**
     * @return the raw text Gemini returned (markdown fences stripped), or
     *         null if the call couldn't be made/failed - callers should
     *         fall back to a deterministic summary rather than let a flaky
     *         third-party API block a quiz submission.
     */
    public String generate(String promptText) {
        if (!isConfigured()) {
            log.warn("Gemini API key not configured - skipping AI analysis for this submission.");
            return null;
        }

        try {
            String url = "https://generativelanguage.googleapis.com/v1beta/models/" + model
                    + ":generateContent?key=" + apiKey;

            Map<String, Object> payload = Map.of(
                    "contents", List.of(Map.of(
                            "parts", List.of(Map.of("text", promptText))
<<<<<<< HEAD
                    ))
=======
                    )),
                    "generationConfig", Map.of(
                            "temperature", 0.0,
                            "responseMimeType", "application/json"
                    )
>>>>>>> master
            );

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            ResponseEntity<String> response = restTemplate.postForEntity(url, new HttpEntity<>(payload, headers), String.class);

            JsonNode root = objectMapper.readTree(response.getBody());
            String text = root.path("candidates").path(0).path("content").path("parts").path(0).path("text").asText(null);
            if (text == null) return null;

            // Strip ```json ... ``` fences if Gemini wrapped the response in one.
            return text.replaceAll("^```[a-zA-Z]*\\s*\\n|```\\s*$", "").trim();
        } catch (Exception e) {
            log.error("Gemini call failed - falling back to deterministic analysis.", e);
            return null;
        }
    }
}
