package com.aayam.app.quiz.controller;

import com.aayam.app.common.exception.BadRequestException;
import com.aayam.app.quiz.dto.*;
import com.aayam.app.quiz.entity.TechnicalQuiz;
import com.aayam.app.quiz.service.TechnicalQuizService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class TechnicalQuizController {

    private final TechnicalQuizService quizService;

    public TechnicalQuizController(TechnicalQuizService quizService) {
        this.quizService = quizService;
    }

    // ---------- Public browsing + admin CRUD, both under /api/quizzes/technical ----------
    // (This is how technical.js was already written - unlike aptitude, technical
    // quiz admin CRUD is NOT under /api/admin/**. SecurityConfig has an explicit
    // ADMIN-only rule carved out for the mutating verbs here.)

    @GetMapping("/api/quizzes/technical")
    public ResponseEntity<List<TechnicalQuiz>> getAllQuizzes() {
        return ResponseEntity.ok(quizService.getAllQuizzes());
    }

    @GetMapping("/api/quizzes/technical/{id}")
    public ResponseEntity<TechnicalQuiz> getQuizById(@PathVariable Integer id) {
        return ResponseEntity.ok(quizService.getQuizById(id));
    }

    @PostMapping("/api/quizzes/technical")
    public ResponseEntity<TechnicalQuiz> createQuiz(@RequestBody QuizAdminDto dto) {
        return new ResponseEntity<>(quizService.createQuiz(dto), HttpStatus.CREATED);
    }

    // Frontend sends the id inside the payload body via PUT /quizzes/technical
    // (no path id) - see TechnicalQuizGrid.jsx's editPayload = {...cleanPayload, id}.
    @PutMapping("/api/quizzes/technical")
    public ResponseEntity<TechnicalQuiz> updateQuizByBodyId(@RequestBody QuizAdminDto dto) {
        if (dto.getId() == null) {
            throw new BadRequestException("Quiz id is required to update a quiz.");
        }
        return ResponseEntity.ok(quizService.updateQuiz(dto.getId(), dto));
    }

    @PutMapping("/api/quizzes/technical/{id}")
    public ResponseEntity<TechnicalQuiz> updateQuiz(@PathVariable Integer id, @RequestBody QuizAdminDto dto) {
        return ResponseEntity.ok(quizService.updateQuiz(id, dto));
    }

    @DeleteMapping("/api/quizzes/technical/{id}")
    public ResponseEntity<Void> deleteQuiz(@PathVariable Integer id) {
        quizService.deleteQuiz(id);
        return ResponseEntity.noContent().build();
    }

    // ---------- Admin global tracking: /api/admin/technical-quizzes ----------

    @GetMapping("/api/admin/technical-quizzes/global-users")
    public ResponseEntity<List<GlobalUserActivityDto>> getGlobalUsers() {
        return ResponseEntity.ok(quizService.getGlobalUsers());
    }

    @GetMapping("/api/admin/technical-quizzes/global-history")
    public ResponseEntity<List<QuizHistoryItemDto>> getGlobalHistory() {
        return ResponseEntity.ok(quizService.getGlobalHistory());
    }

    // ---------- Student session flow: /api/student/technical-quizzes ----------

    @PostMapping("/api/student/technical-quizzes/{quizId}/start")
    public ResponseEntity<StartSessionResponseDto> startOrResume(@PathVariable Integer quizId,
                                                                   @RequestParam Integer userId) {
        return ResponseEntity.ok(quizService.startOrResumeQuiz(quizId, userId));
    }

    @PostMapping("/api/student/technical-quizzes/submit/{responseId}")
    public ResponseEntity<QuizResponseDto> submitSession(@PathVariable Integer responseId,
                                                           @RequestBody QuizSubmissionDto submissionDto) {
        return ResponseEntity.ok(quizService.submitSession(responseId, submissionDto));
    }

    @GetMapping("/api/student/technical-quizzes/history")
    public ResponseEntity<List<QuizHistoryItemDto>> getStudentHistory(@RequestParam Integer userId) {
        return ResponseEntity.ok(quizService.getStudentHistory(userId));
    }

    @GetMapping("/api/student/technical-quizzes/report/{responseId}")
    public ResponseEntity<QuizHistoryItemDto> getReportDetails(@PathVariable Integer responseId) {
        return ResponseEntity.ok(quizService.getReportDetails(responseId));
    }

    // ---------- Leaderboard functionality (Accessible to both Admin & User) ----------

    @GetMapping("/api/quizzes/technical/leaderboard")
    public ResponseEntity<List<QuizLeaderboardEntryDto>> getLeaderboard() {
        return ResponseEntity.ok(quizService.getLeaderboard());
    }

    @GetMapping("/api/quizzes/technical/{id}/leaderboard")
    public ResponseEntity<List<QuizLeaderboardEntryDto>> getLeaderboardByQuizId(@PathVariable Integer id) {
        return ResponseEntity.ok(quizService.getLeaderboardByQuizId(id));
    }

    @GetMapping("/api/admin/technical-quizzes/leaderboard")
    public ResponseEntity<List<QuizLeaderboardEntryDto>> getAdminLeaderboard() {
        return ResponseEntity.ok(quizService.getLeaderboard());
    }
}
