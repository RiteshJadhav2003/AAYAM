package com.aayam.app.quiz.controller;

import com.aayam.app.quiz.dto.QuizLeaderboardEntryDto;
import com.aayam.app.quiz.entity.TechnicalQuiz;
import com.aayam.app.quiz.service.TechnicalQuizService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.http.ResponseEntity;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class TechnicalQuizControllerTest {

    @Mock
    private TechnicalQuizService quizService;

    @InjectMocks
    private TechnicalQuizController quizController;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    @DisplayName("GET /api/quizzes/technical should return list of technical quizzes")
    void testGetAllQuizzes() {
        TechnicalQuiz q = TechnicalQuiz.builder().id(1).title("Java Quiz").build();
        when(quizService.getAllQuizzes()).thenReturn(List.of(q));

        ResponseEntity<List<TechnicalQuiz>> response = quizController.getAllQuizzes();

        assertNotNull(response.getBody());
        assertEquals(1, response.getBody().size());
        assertEquals("Java Quiz", response.getBody().get(0).getTitle());
    }

    @Test
    @DisplayName("GET /api/quizzes/technical/leaderboard should return technical leaderboard")
    void testGetLeaderboard() {
        QuizLeaderboardEntryDto entry = QuizLeaderboardEntryDto.builder()
                .rank(1)
                .userId(201)
                .userName("Developer 1")
                .bestScorePercentage(88.5)
                .category("Technical")
                .build();

        when(quizService.getLeaderboard()).thenReturn(List.of(entry));

        ResponseEntity<List<QuizLeaderboardEntryDto>> response = quizController.getLeaderboard();

        assertNotNull(response.getBody());
        assertEquals(1, response.getBody().size());
        assertEquals(1, response.getBody().get(0).getRank());
        assertEquals(88.5, response.getBody().get(0).getBestScorePercentage());
    }
}
