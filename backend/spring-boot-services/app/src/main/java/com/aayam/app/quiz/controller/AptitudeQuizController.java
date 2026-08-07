package com.aayam.app.quiz.controller;

import com.aayam.app.quiz.dto.*;
import com.aayam.app.quiz.entity.AptitudeQuiz;
import com.aayam.app.quiz.service.AptitudeQuizService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class AptitudeQuizController {

    private final AptitudeQuizService quizService;

    public AptitudeQuizController(AptitudeQuizService quizService) {
        this.quizService = quizService;
    }

    // ---------- Public browsing: /api/quizzes/aptitude ----------

    @GetMapping("/api/quizzes/aptitude")
    public ResponseEntity<List<AptitudeQuiz>> getAllQuizzes() {
        return ResponseEntity.ok(quizService.getAllQuizzes());
    }

    @GetMapping("/api/quizzes/aptitude/{id}")
    public ResponseEntity<AptitudeQuiz> getQuizById(@PathVariable Integer id) {
        return ResponseEntity.ok(quizService.getQuizById(id));
    }

    // ---------- Admin quiz CRUD: /api/admin/aptitude-quizzes ----------

    @PostMapping("/api/admin/aptitude-quizzes")
    public ResponseEntity<AptitudeQuiz> createQuiz(@RequestBody QuizAdminDto dto) {
        return new ResponseEntity<>(quizService.createQuiz(dto), HttpStatus.CREATED);
    }

    @PutMapping("/api/admin/aptitude-quizzes/{id}")
    public ResponseEntity<AptitudeQuiz> updateQuiz(@PathVariable Integer id, @RequestBody QuizAdminDto dto) {
        return ResponseEntity.ok(quizService.updateQuiz(id, dto));
    }

    @DeleteMapping("/api/admin/aptitude-quizzes/{id}")
    public ResponseEntity<Void> deleteQuiz(@PathVariable Integer id) {
        quizService.deleteQuiz(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/api/admin/aptitude-quizzes/global-users")
    public ResponseEntity<List<GlobalUserActivityDto>> getGlobalUsers() {
        return ResponseEntity.ok(quizService.getGlobalUsers());
    }

    @GetMapping("/api/admin/aptitude-quizzes/global-history")
    public ResponseEntity<List<QuizHistoryItemDto>> getGlobalHistory() {
        return ResponseEntity.ok(quizService.getGlobalHistory());
    }

    // ---------- Student session flow: /api/student/aptitude-quizzes ----------

    @PostMapping("/api/student/aptitude-quizzes/{quizId}/start")
    public ResponseEntity<StartSessionResponseDto> startOrResume(@PathVariable Integer quizId,
                                                                   @RequestParam Integer userId) {
        return ResponseEntity.ok(quizService.startOrResumeQuiz(quizId, userId));
    }

    @PostMapping("/api/student/aptitude-quizzes/submit/{responseId}")
    public ResponseEntity<QuizResponseDto> submitSession(@PathVariable Integer responseId,
                                                           @RequestBody QuizSubmissionDto submissionDto) {
        return ResponseEntity.ok(quizService.submitSession(responseId, submissionDto));
    }

    @GetMapping("/api/student/aptitude-quizzes/history")
    public ResponseEntity<List<QuizHistoryItemDto>> getStudentHistory(@RequestParam Integer userId) {
        return ResponseEntity.ok(quizService.getStudentHistory(userId));
    }

    @GetMapping("/api/student/aptitude-quizzes/report/{responseId}")
    public ResponseEntity<QuizHistoryItemDto> getReportDetails(@PathVariable Integer responseId) {
        return ResponseEntity.ok(quizService.getReportDetails(responseId));
    }

    // ---------- Leaderboard functionality (Accessible to both Admin & User) ----------

    @GetMapping("/api/quizzes/aptitude/leaderboard")
    public ResponseEntity<List<QuizLeaderboardEntryDto>> getLeaderboard() {
        return ResponseEntity.ok(quizService.getLeaderboard());
    }

    @GetMapping("/api/quizzes/aptitude/{id}/leaderboard")
    public ResponseEntity<List<QuizLeaderboardEntryDto>> getLeaderboardByQuizId(@PathVariable Integer id) {
        return ResponseEntity.ok(quizService.getLeaderboardByQuizId(id));
    }

    @GetMapping("/api/admin/aptitude-quizzes/leaderboard")
    public ResponseEntity<List<QuizLeaderboardEntryDto>> getAdminLeaderboard() {
        return ResponseEntity.ok(quizService.getLeaderboard());
    }
}
