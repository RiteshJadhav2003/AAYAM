package com.aayam.app.common.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.MediaType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.stereotype.Component;

import java.util.Map;

/**
 * Without these, Spring Security's default 401/403 responses are either
 * empty or shaped like {"timestamp":..,"status":403,"error":"Forbidden"} -
 * no "message" key. Every frontend page reads errors as
 * err.response.data.message, so a security rejection was silently falling
 * through to the frontend's own generic "An unexpected error occurred."
 * fallback instead of showing something like "Admins only." This is what
 * was actually happening when Technical Quiz creation failed: the logged-in
 * account just isn't an Admin yet (self-registration always creates a
 * Student - see AuthService.cs's SelfRegisterRole comment and Program.cs's
 * SeedAdmin bootstrap for how to grant the first Admin).
 */
@Component
public class RestAuthEntryPoints implements AuthenticationEntryPoint, AccessDeniedHandler {

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    public void commence(HttpServletRequest request, HttpServletResponse response, AuthenticationException authException)
            throws java.io.IOException {
        writeJson(response, HttpServletResponse.SC_UNAUTHORIZED,
                "You need to be logged in to do that. Please sign in and try again.");
    }

    @Override
    public void handle(HttpServletRequest request, HttpServletResponse response, AccessDeniedException accessDeniedException)
            throws java.io.IOException {
        writeJson(response, HttpServletResponse.SC_FORBIDDEN,
                "Your account doesn't have permission to do that. This action requires an Admin role.");
    }

    private void writeJson(HttpServletResponse response, int status, String message) throws java.io.IOException {
        response.setStatus(status);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.getWriter().write(objectMapper.writeValueAsString(Map.of("message", message)));
    }
}
