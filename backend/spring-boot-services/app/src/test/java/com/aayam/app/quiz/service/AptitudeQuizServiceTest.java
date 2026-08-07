package com.aayam.app.quiz.service;

import com.aayam.app.common.identity.AppUser;
import com.aayam.app.common.identity.AppUserRepository;
import com.aayam.app.quiz.dto.*;
import com.aayam.app.quiz.entity.AptitudeQuiz;
import com.aayam.app.quiz.entity.AptitudeQuizResponse;
import com.aayam.app.quiz.repository.AptitudeQuizRepository;
import com.aayam.app.quiz.repository.AptitudeQuizResponseRepository;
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
class AptitudeQuizServiceTest {

    @Mock
    private AptitudeQuizRepository quizRepository;

    @Mock
    private AptitudeQuizResponseRepository responseRepository;

    @Mock
    private AppUserRepository appUserRepository;

    @Spy
    private ObjectMapper objectMapper = new ObjectMapper();

    @InjectMocks
    private AptitudeQuizService aptitudeQuizService;

    private AptitudeQuiz sampleQuiz;
    private AppUser sampleUser;

    @BeforeEach
    void setUp() {
        sampleQuiz = AptitudeQuiz.builder()
                .id(1)
                .title("Quantitative Aptitude Test")
                .description("Test your math skills")
                .durationInMinutes(30)
                .totalQuestionsAllowed(10)
                .isActive(true)
                .createdAt(LocalDateTime.now())
                .build();

        sampleUser = AppUser.builder()
                .id(101)
                .name("John Doe")
                .email("john@example.com")
                .build();
    }

    @Test
    @DisplayName("Should retrieve all aptitude quizzes")
    void testGetAllQuizzes() {
        when(quizRepository.findAll()).thenReturn(List.of(sampleQuiz));

        List<AptitudeQuiz> result = aptitudeQuizService.getAllQuizzes();

        assertEquals(1, result.size());
        assertEquals("Quantitative Aptitude Test", result.get(0).getTitle());
        verify(quizRepository, times(1)).findAll();
    }

    @Test
    @DisplayName("Should retrieve aptitude quiz by ID")
    void testGetQuizById() {
        when(quizRepository.findById(1)).thenReturn(Optional.of(sampleQuiz));

        AptitudeQuiz result = aptitudeQuizService.getQuizById(1);

        assertNotNull(result);
        assertEquals(1, result.getId());
        assertEquals("Quantitative Aptitude Test", result.getTitle());
    }

    @Test
    @DisplayName("Should create new aptitude quiz successfully")
    void testCreateQuiz() {
        QuizAdminDto dto = QuizAdminDto.builder()
                .title("Verbal Ability")
                .description("Verbal test")
                .durationInMinutes(20)
                .totalQuestionsAllowed(5)
                .isActive(true)
                .build();

        when(quizRepository.findAll()).thenReturn(List.of());
        when(quizRepository.save(any(AptitudeQuiz.class))).thenAnswer(i -> {
            AptitudeQuiz q = i.getArgument(0);
            q.setId(2);
            return q;
        });

        AptitudeQuiz created = aptitudeQuizService.createQuiz(dto);

        assertNotNull(created);
        assertEquals("Verbal Ability", created.getTitle());
        verify(quizRepository, times(1)).save(any(AptitudeQuiz.class));
    }

    @Test
    @DisplayName("Should calculate Leaderboard considering BEST score when user takes multiple tests")
    void testGetLeaderboard_BestScoreConsidered() throws Exception {
        AppUser user1 = AppUser.builder().id(101).name("Alice").email("alice@example.com").build();
        AppUser user2 = AppUser.builder().id(102).name("Bob").email("bob@example.com").build();

        QuizEvaluationResultDto evalUser1Attempt1 = QuizEvaluationResultDto.builder()
                .scorePercentage(60.0).correctCount(6).totalQuestions(10).build();
        QuizEvaluationResultDto evalUser1Attempt2 = QuizEvaluationResultDto.builder()
                .scorePercentage(90.0).correctCount(9).totalQuestions(10).build(); // Best attempt for Alice

        QuizEvaluationResultDto evalUser2Attempt1 = QuizEvaluationResultDto.builder()
                .scorePercentage(75.0).correctCount(7).totalQuestions(10).build(); // Only attempt for Bob

        AptitudeQuizResponse r1 = AptitudeQuizResponse.builder()
                .id(1).aptitudeQuizId(1).userId(101).status("Submitted")
                .startedAt(LocalDateTime.now().minusDays(2))
                .submittedAt(LocalDateTime.now().minusDays(2))
                .geminiAnalysis(objectMapper.writeValueAsString(evalUser1Attempt1))
                .build();

        AptitudeQuizResponse r2 = AptitudeQuizResponse.builder()
                .id(2).aptitudeQuizId(1).userId(101).status("Submitted")
                .startedAt(LocalDateTime.now().minusDays(1))
                .submittedAt(LocalDateTime.now().minusDays(1))
                .geminiAnalysis(objectMapper.writeValueAsString(evalUser1Attempt2))
                .build();

        AptitudeQuizResponse r3 = AptitudeQuizResponse.builder()
                .id(3).aptitudeQuizId(1).userId(102).status("Submitted")
                .startedAt(LocalDateTime.now().minusDays(1))
                .submittedAt(LocalDateTime.now().minusDays(1))
                .geminiAnalysis(objectMapper.writeValueAsString(evalUser2Attempt1))
                .build();

        when(responseRepository.findAll()).thenReturn(List.of(r1, r2, r3));
        when(appUserRepository.findById(101)).thenReturn(Optional.of(user1));
        when(appUserRepository.findById(102)).thenReturn(Optional.of(user2));

        List<QuizLeaderboardEntryDto> leaderboard = aptitudeQuizService.getLeaderboard();

        assertEquals(2, leaderboard.size());

        // Alice (90%) should be rank 1
        assertEquals(1, leaderboard.get(0).getRank());
        assertEquals(101, leaderboard.get(0).getUserId());
        assertEquals("Alice", leaderboard.get(0).getUserName());
        assertEquals(90.0, leaderboard.get(0).getBestScorePercentage());
        assertEquals(2, leaderboard.get(0).getTestsAttempted());

        // Bob (75%) should be rank 2
        assertEquals(2, leaderboard.get(1).getRank());
        assertEquals(102, leaderboard.get(1).getUserId());
        assertEquals("Bob", leaderboard.get(1).getUserName());
        assertEquals(75.0, leaderboard.get(1).getBestScorePercentage());
        assertEquals(1, leaderboard.get(1).getTestsAttempted());
    }
}
