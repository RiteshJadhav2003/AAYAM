package com.aayam.app.coding.controller;

import com.aayam.app.coding.dto.*;
import com.aayam.app.coding.entity.CodingContest;
import com.aayam.app.coding.entity.CodingQuestion;
import com.aayam.app.coding.service.CodingContestService;
import com.aayam.app.common.exception.BadRequestException;
import com.aayam.app.quiz.dto.GlobalUserActivityDto;
import com.aayam.app.quiz.dto.QuizHistoryItemDto;
import com.aayam.app.quiz.dto.QuizLeaderboardEntryDto;
import com.aayam.app.quiz.dto.QuizResponseDto;
import com.aayam.app.quiz.dto.StartSessionResponseDto;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class CodingContestController {

    private final CodingContestService contestService;

    public CodingContestController(CodingContestService contestService) {
        this.contestService = contestService;
    }

    // ---------- Public browsing + admin contest CRUD ----------

    @GetMapping("/api/quizzes/coding")
    public ResponseEntity<List<CodingContest>> getAllContests() {
        return ResponseEntity.ok(contestService.getAllContests());
    }

    @GetMapping("/api/quizzes/coding/{id}")
    public ResponseEntity<CodingContest> getContestById(@PathVariable Integer id) {
        return ResponseEntity.ok(contestService.getContestById(id));
    }

    @PostMapping("/api/quizzes/coding")
    public ResponseEntity<CodingContest> createContest(@RequestBody CodingContestDto dto) {
        return new ResponseEntity<>(contestService.createContest(dto), HttpStatus.CREATED);
    }

    @PutMapping("/api/quizzes/coding")
    public ResponseEntity<CodingContest> updateContestByBodyId(@RequestBody CodingContestDto dto) {
        if (dto.getId() == null) {
            throw new BadRequestException("Contest ID is required to update a contest.");
        }
        return ResponseEntity.ok(contestService.updateContest(dto.getId(), dto));
    }

    @PutMapping("/api/quizzes/coding/{id}")
    public ResponseEntity<CodingContest> updateContest(@PathVariable Integer id, @RequestBody CodingContestDto dto) {
        return ResponseEntity.ok(contestService.updateContest(id, dto));
    }

    @DeleteMapping("/api/quizzes/coding/{id}")
    public ResponseEntity<Void> deleteContest(@PathVariable Integer id) {
        contestService.deleteContest(id);
        return ResponseEntity.noContent().build();
    }

    // ---------- Question Management ----------

    @GetMapping("/api/admin/coding-questions/contest/{contestId}")
    public ResponseEntity<List<CodingQuestion>> getQuestionsByContestId(@PathVariable Integer contestId) {
        return ResponseEntity.ok(contestService.getQuestionsByContestId(contestId));
    }

    @PostMapping("/api/admin/coding-questions")
    public ResponseEntity<CodingQuestion> addQuestion(@RequestBody CodingQuestionDto dto) {
        return new ResponseEntity<>(contestService.addQuestion(dto), HttpStatus.CREATED);
    }

    @PutMapping("/api/admin/coding-questions/{id}")
    public ResponseEntity<CodingQuestion> updateQuestion(@PathVariable Integer id, @RequestBody CodingQuestionDto dto) {
        return ResponseEntity.ok(contestService.updateQuestion(id, dto));
    }

    @DeleteMapping("/api/admin/coding-questions/{id}")
    public ResponseEntity<Void> deleteQuestion(@PathVariable Integer id) {
        contestService.deleteQuestion(id);
        return ResponseEntity.noContent().build();
    }

    // ---------- Candidate session flow ----------

    @PostMapping("/api/student/coding-quizzes/{contestId}/start")
    public ResponseEntity<StartSessionResponseDto> startOrResume(@PathVariable Integer contestId,
                                                                   @RequestParam Integer userId) {
        return ResponseEntity.ok(contestService.startOrResumeQuiz(contestId, userId));
    }

    @PostMapping("/api/student/coding-quizzes/submit/{responseId}")
    public ResponseEntity<QuizResponseDto> submitSession(@PathVariable Integer responseId,
                                                           @RequestBody CodingSubmissionDto submissionDto) {
        return ResponseEntity.ok(contestService.submitSession(responseId, submissionDto));
    }

    @GetMapping("/api/student/coding-quizzes/history")
    public ResponseEntity<List<QuizHistoryItemDto>> getStudentHistory(@RequestParam Integer userId) {
        return ResponseEntity.ok(contestService.getStudentHistory(userId));
    }

    @GetMapping("/api/student/coding-quizzes/report/{responseId}")
    public ResponseEntity<QuizHistoryItemDto> getReportDetails(@PathVariable Integer responseId) {
        return ResponseEntity.ok(contestService.getReportDetails(responseId));
    }

    // ---------- Admin global tracking ----------

    @GetMapping("/api/admin/coding-quizzes/global-users")
    public ResponseEntity<List<GlobalUserActivityDto>> getGlobalUsers() {
        return ResponseEntity.ok(contestService.getGlobalUsers());
    }

    @GetMapping("/api/admin/coding-quizzes/global-history")
    public ResponseEntity<List<QuizHistoryItemDto>> getGlobalHistory() {
        return ResponseEntity.ok(contestService.getGlobalHistory());
    }

    // ---------- Leaderboard functionality (Accessible to both Admin & User) ----------

    @GetMapping({"/api/quizzes/coding/leaderboard", "/api/coding/leaderboard"})
    public ResponseEntity<List<QuizLeaderboardEntryDto>> getLeaderboard() {
        return ResponseEntity.ok(contestService.getLeaderboard());
    }

    @GetMapping({"/api/quizzes/coding/{id}/leaderboard", "/api/coding/{id}/leaderboard"})
    public ResponseEntity<List<QuizLeaderboardEntryDto>> getLeaderboardByContestId(@PathVariable Integer id) {
        return ResponseEntity.ok(contestService.getLeaderboardByContestId(id));
    }

    @GetMapping("/api/admin/coding-quizzes/leaderboard")
    public ResponseEntity<List<QuizLeaderboardEntryDto>> getAdminLeaderboard() {
        return ResponseEntity.ok(contestService.getLeaderboard());
    }
}
