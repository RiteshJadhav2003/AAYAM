package com.aayam.app.coding.controller;

import com.aayam.app.coding.entity.CodingContest;
import com.aayam.app.coding.service.CodingContestService;
import com.aayam.app.quiz.dto.QuizLeaderboardEntryDto;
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

class CodingContestControllerTest {

    @Mock
    private CodingContestService contestService;

    @InjectMocks
    private CodingContestController contestController;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    @DisplayName("GET /api/quizzes/coding should return list of coding contests")
    void testGetAllContests() {
        CodingContest contest = CodingContest.builder().id(1).title("Coding Contest 1").build();
        when(contestService.getAllContests()).thenReturn(List.of(contest));

        ResponseEntity<List<CodingContest>> response = contestController.getAllContests();

        assertNotNull(response.getBody());
        assertEquals(1, response.getBody().size());
        assertEquals("Coding Contest 1", response.getBody().get(0).getTitle());
    }

    @Test
    @DisplayName("GET /api/quizzes/coding/leaderboard should return coding leaderboard")
    void testGetLeaderboard() {
        QuizLeaderboardEntryDto entry = QuizLeaderboardEntryDto.builder()
                .rank(1)
                .userId(301)
                .userName("Coder 1")
                .bestScorePercentage(92.0)
                .category("Coding")
                .build();

        when(contestService.getLeaderboard()).thenReturn(List.of(entry));

        ResponseEntity<List<QuizLeaderboardEntryDto>> response = contestController.getLeaderboard();

        assertNotNull(response.getBody());
        assertEquals(1, response.getBody().size());
        assertEquals(1, response.getBody().get(0).getRank());
        assertEquals(92.0, response.getBody().get(0).getBestScorePercentage());
    }
}
