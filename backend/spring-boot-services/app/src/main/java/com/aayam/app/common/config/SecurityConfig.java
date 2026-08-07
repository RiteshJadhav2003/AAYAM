package com.aayam.app.common.config;

import com.aayam.app.common.security.JwtAuthenticationFilter;
import com.aayam.app.common.security.RestAuthEntryPoints;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

/**
 * This service owns no login endpoint - every request must carry a Bearer
 * token issued by the .NET AayamApi (see JwtUtil for why the signing key has
 * to be Base64-decoded to match). Quiz *browsing* stays public (GET), quiz
 * *taking* requires any logged-in user, and quiz *administration* requires
 * the Admin role - same shape as how the .NET side gates its own endpoints.
 */
@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final RestAuthEntryPoints restAuthEntryPoints;

    private static final String[] PUBLIC_GET_ENDPOINTS = {
            "/api/quizzes/aptitude", "/api/quizzes/aptitude/**",
<<<<<<< HEAD
            "/api/quizzes/technical", "/api/quizzes/technical/**"
=======
            "/api/quizzes/technical", "/api/quizzes/technical/**",
            "/api/quizzes/coding", "/api/quizzes/coding/**"
>>>>>>> master
    };

    private static final String[] PUBLIC_ENDPOINTS = {
            "/v3/api-docs/**", "/swagger-ui/**", "/swagger-ui.html"
    };

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable)
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .exceptionHandling(ex -> ex
                .authenticationEntryPoint(restAuthEntryPoints)
                .accessDeniedHandler(restAuthEntryPoints)
            )
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(PUBLIC_ENDPOINTS).permitAll()
                .requestMatchers(HttpMethod.GET, PUBLIC_GET_ENDPOINTS).permitAll()
<<<<<<< HEAD
                // Technical quiz create/update/delete live under /api/quizzes/technical
                // (not /api/admin/**, matching how technical.js was already written),
                // so they need an explicit ADMIN-only rule of their own.
                .requestMatchers(HttpMethod.POST, "/api/quizzes/technical").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PUT, "/api/quizzes/technical", "/api/quizzes/technical/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/api/quizzes/technical/**").hasRole("ADMIN")
                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                .requestMatchers("/api/student/**").authenticated()
                .requestMatchers("/api/assignments/files/**").authenticated()
                .requestMatchers("/api/resume/**").authenticated()
=======
                // Technical & Coding quiz create/update/delete live under /api/quizzes/
                .requestMatchers(HttpMethod.POST, "/api/quizzes/technical", "/api/quizzes/coding").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PUT, "/api/quizzes/technical", "/api/quizzes/technical/**", "/api/quizzes/coding", "/api/quizzes/coding/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/api/quizzes/technical/**", "/api/quizzes/coding/**").hasRole("ADMIN")
                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                .requestMatchers("/api/student/**").authenticated()
>>>>>>> master
                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(List.of("*"));
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}
