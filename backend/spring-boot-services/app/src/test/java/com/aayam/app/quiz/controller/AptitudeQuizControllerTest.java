package com.aayam.app.quiz.controller;

import com.aayam.app.quiz.dto.QuizLeaderboardEntryDto;
import com.aayam.app.quiz.entity.AptitudeQuiz;
import com.aayam.app.quiz.service.AptitudeQuizService;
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

class AptitudeQuizControllerTest {

    @Mock
    private AptitudeQuizService quizService;

    @InjectMocks
    private AptitudeQuizController quizController;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    @DisplayName("GET /api/quizzes/aptitude should return list of quizzes")
    void testGetAllQuizzes() {
        AptitudeQuiz q = AptitudeQuiz.builder().id(1).title("Aptitude Test 1").build();
        when(quizService.getAllQuizzes()).thenReturn(List.of(q));

        ResponseEntity<List<AptitudeQuiz>> response = quizController.getAllQuizzes();

        assertNotNull(response.getBody());
        assertEquals(1, response.getBody().size());
        assertEquals("Aptitude Test 1", response.getBody().get(0).getTitle());
    }

    @Test
    @DisplayName("GET /api/quizzes/aptitude/leaderboard should return leaderboard")
    void testGetLeaderboard() {
        QuizLeaderboardEntryDto entry = QuizLeaderboardEntryDto.builder()
                .rank(1)
                .userId(101)
                .userName("Candidate 1")
                .bestScorePercentage(95.0)
                .category("Aptitude")
                .build();

        when(quizService.getLeaderboard()).thenReturn(List.of(entry));

        ResponseEntity<List<QuizLeaderboardEntryDto>> response = quizController.getLeaderboard();

        assertNotNull(response.getBody());
        assertEquals(1, response.getBody().size());
        assertEquals(1, response.getBody().get(0).getRank());
        assertEquals(95.0, response.getBody().get(0).getBestScorePercentage());
    }
}
