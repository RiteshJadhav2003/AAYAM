package com.aayam.app.coding.service;

import com.aayam.app.coding.dto.*;
import com.aayam.app.coding.entity.CodingContest;
import com.aayam.app.coding.entity.CodingQuizResponse;
import com.aayam.app.coding.repository.CodingContestRepository;
import com.aayam.app.coding.repository.CodingQuestionRepository;
import com.aayam.app.coding.repository.CodingQuizResponseRepository;
import com.aayam.app.common.ai.GeminiClient;
import com.aayam.app.common.identity.AppUser;
import com.aayam.app.common.identity.AppUserRepository;
import com.aayam.app.quiz.dto.QuizLeaderboardEntryDto;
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
class CodingContestServiceTest {

    @Mock
    private CodingContestRepository contestRepository;

    @Mock
    private CodingQuestionRepository questionRepository;

    @Mock
    private CodingQuizResponseRepository responseRepository;

    @Mock
    private AppUserRepository appUserRepository;

    @Mock
    private GeminiClient geminiClient;

    @Spy
    private ObjectMapper objectMapper = new ObjectMapper();

    @InjectMocks
    private CodingContestService codingContestService;

    private CodingContest sampleContest;

    @BeforeEach
    void setUp() {
        sampleContest = CodingContest.builder()
                .id(1)
                .title("DSA Coding Challenge 2026")
                .description("Data structures & algorithms contest")
                .durationInMinutes(45)
                .totalQuestionsAllowed(5)
                .isActive(true)
                .createdAt(LocalDateTime.now())
                .build();
    }

    @Test
    @DisplayName("Should retrieve all coding contests")
    void testGetAllContests() {
        when(contestRepository.findAll()).thenReturn(List.of(sampleContest));

        List<CodingContest> result = codingContestService.getAllContests();

        assertEquals(1, result.size());
        assertEquals("DSA Coding Challenge 2026", result.get(0).getTitle());
    }

    @Test
    @DisplayName("Should create new coding contest successfully")
    void testCreateContest() {
        CodingContestDto dto = CodingContestDto.builder()
                .title("Dynamic Programming Challenge")
                .description("DP contest")
                .durationInMinutes(60)
                .totalQuestionsAllowed(3)
                .isActive(true)
                .build();

        when(contestRepository.save(any(CodingContest.class))).thenAnswer(i -> {
            CodingContest c = i.getArgument(0);
            c.setId(2);
            return c;
        });

        CodingContest created = codingContestService.createContest(dto);

        assertNotNull(created);
        assertEquals("Dynamic Programming Challenge", created.getTitle());
        verify(contestRepository, times(1)).save(any(CodingContest.class));
    }

    @Test
    @DisplayName("Should calculate Coding Leaderboard considering BEST score when user has multiple attempts")
    void testGetLeaderboard_BestScoreConsidered() {
        AppUser user1 = AppUser.builder().id(301).name("David").email("david@example.com").build();
        AppUser user2 = AppUser.builder().id(302).name("Emma").email("emma@example.com").build();

        CodingQuizResponse r1 = CodingQuizResponse.builder()
                .id(1).codingContestId(1).userId(301).status("Submitted")
                .startedAt(LocalDateTime.now().minusDays(2))
                .submittedAt(LocalDateTime.now().minusDays(2))
                .totalScore(15.0).maxScore(30.0) // 50% score for David attempt 1
                .build();

        CodingQuizResponse r2 = CodingQuizResponse.builder()
                .id(2).codingContestId(1).userId(301).status("Submitted")
                .startedAt(LocalDateTime.now().minusDays(1))
                .submittedAt(LocalDateTime.now().minusDays(1))
                .totalScore(27.0).maxScore(30.0) // 90% BEST score for David attempt 2
                .build();

        CodingQuizResponse r3 = CodingQuizResponse.builder()
                .id(3).codingContestId(1).userId(302).status("Submitted")
                .startedAt(LocalDateTime.now().minusDays(1))
                .submittedAt(LocalDateTime.now().minusDays(1))
                .totalScore(24.0).maxScore(30.0) // 80% score for Emma
                .build();

        when(responseRepository.findAll()).thenReturn(List.of(r1, r2, r3));
        when(appUserRepository.findById(301)).thenReturn(Optional.of(user1));
        when(appUserRepository.findById(302)).thenReturn(Optional.of(user2));

        List<QuizLeaderboardEntryDto> leaderboard = codingContestService.getLeaderboard();

        assertEquals(2, leaderboard.size());

        // David (90%) should be rank 1
        assertEquals(1, leaderboard.get(0).getRank());
        assertEquals(301, leaderboard.get(0).getUserId());
        assertEquals("David", leaderboard.get(0).getUserName());
        assertEquals(90.0, leaderboard.get(0).getBestScorePercentage());
        assertEquals(2, leaderboard.get(0).getTestsAttempted());

        // Emma (80%) should be rank 2
        assertEquals(2, leaderboard.get(1).getRank());
        assertEquals(302, leaderboard.get(1).getUserId());
        assertEquals("Emma", leaderboard.get(1).getUserName());
        assertEquals(80.0, leaderboard.get(1).getBestScorePercentage());
        assertEquals(1, leaderboard.get(1).getTestsAttempted());
    }
}
