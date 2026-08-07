package com.aayam.app.quiz.service;

import com.aayam.app.common.identity.AppUser;
import com.aayam.app.common.identity.AppUserRepository;
import com.aayam.app.quiz.dto.*;
import com.aayam.app.quiz.entity.TechnicalQuiz;
import com.aayam.app.quiz.entity.TechnicalQuizResponse;
import com.aayam.app.quiz.repository.TechnicalQuizRepository;
import com.aayam.app.quiz.repository.TechnicalQuizResponseRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TechnicalQuizServiceTest {

    @Mock
    private TechnicalQuizRepository quizRepository;

    @Mock
    private TechnicalQuizResponseRepository responseRepository;

    @Mock
    private AppUserRepository appUserRepository;

    @Spy
    private ObjectMapper objectMapper = new ObjectMapper();

    @InjectMocks
    private TechnicalQuizService technicalQuizService;

    private TechnicalQuiz sampleQuiz;

    @BeforeEach
    void setUp() {
        sampleQuiz = TechnicalQuiz.builder()
                .id(1)
                .title("Java Fundamentals Quiz")
                .description("Test Java knowledge")
                .durationInMinutes(25)
                .totalQuestionsAllowed(10)
                .isActive(true)
                .createdAt(LocalDateTime.now())
                .build();
    }

    @Test
    @DisplayName("Should retrieve all technical quizzes")
    void testGetAllQuizzes() {
        when(quizRepository.findAll()).thenReturn(List.of(sampleQuiz));

        List<TechnicalQuiz> result = technicalQuizService.getAllQuizzes();

        assertEquals(1, result.size());
        assertEquals("Java Fundamentals Quiz", result.get(0).getTitle());
    }

    @Test
    @DisplayName("Should calculate Technical Leaderboard considering BEST score when user takes multiple tests")
    void testGetLeaderboard_BestScoreConsidered() throws Exception {
        AppUser user1 = AppUser.builder().id(201).name("Charlie").email("charlie@example.com").build();

        QuizEvaluationResultDto evalAttempt1 = QuizEvaluationResultDto.builder()
                .scorePercentage(50.0).correctCount(5).totalQuestions(10).build();
        QuizEvaluationResultDto evalAttempt2 = QuizEvaluationResultDto.builder()
                .scorePercentage(100.0).correctCount(10).totalQuestions(10).build(); // Best score for Charlie

        TechnicalQuizResponse r1 = TechnicalQuizResponse.builder()
                .id(1).technicalQuizId(1).userId(201).status("Submitted")
                .startedAt(LocalDateTime.now().minusDays(3))
                .submittedAt(LocalDateTime.now().minusDays(3))
                .geminiAnalysis(objectMapper.writeValueAsString(evalAttempt1))
                .build();

        TechnicalQuizResponse r2 = TechnicalQuizResponse.builder()
                .id(2).technicalQuizId(1).userId(201).status("Submitted")
                .startedAt(LocalDateTime.now().minusDays(1))
                .submittedAt(LocalDateTime.now().minusDays(1))
                .geminiAnalysis(objectMapper.writeValueAsString(evalAttempt2))
                .build();

        when(responseRepository.findAll()).thenReturn(List.of(r1, r2));
        when(appUserRepository.findById(201)).thenReturn(Optional.of(user1));

        List<QuizLeaderboardEntryDto> leaderboard = technicalQuizService.getLeaderboard();

        assertEquals(1, leaderboard.size());
        assertEquals(1, leaderboard.get(0).getRank());
        assertEquals(201, leaderboard.get(0).getUserId());
        assertEquals("Charlie", leaderboard.get(0).getUserName());
        assertEquals(100.0, leaderboard.get(0).getBestScorePercentage());
        assertEquals(2, leaderboard.get(0).getTestsAttempted());
    }
}
