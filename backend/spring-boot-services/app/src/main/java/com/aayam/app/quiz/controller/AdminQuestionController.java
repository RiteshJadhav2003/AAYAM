package com.aayam.app.quiz.controller;

import com.aayam.app.quiz.dto.AptitudeQuestionDto;
import com.aayam.app.quiz.entity.AptitudeQuestion;
import com.aayam.app.quiz.service.AptitudeQuestionService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

// This path (/api/admin/questions) is used ONLY by aptitudeApi (aptitude.js).
// Technical questions live at /api/admin/technical-questions via
// TechnicalQuestionController - the two frontends send incompatible payload
// shapes (trait/points-weighted JSON string vs. a plain options[] + a single
// correctOption index), so they can no longer share one endpoint the way the
// original AdminQuestionController tried to.
@RestController
@RequestMapping("/api/admin/questions")
public class AdminQuestionController {

    private final AptitudeQuestionService questionService;

    public AdminQuestionController(AptitudeQuestionService questionService) {
        this.questionService = questionService;
    }

    @PostMapping
    public ResponseEntity<AptitudeQuestion> addQuestion(@RequestBody AptitudeQuestionDto dto) {
        return new ResponseEntity<>(questionService.addQuestion(dto), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<AptitudeQuestion> updateQuestion(@PathVariable Integer id, @RequestBody AptitudeQuestionDto dto) {
        return ResponseEntity.ok(questionService.updateQuestion(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteQuestion(@PathVariable Integer id) {
        questionService.deleteQuestion(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/quiz/{quizId}")
    public ResponseEntity<List<AptitudeQuestion>> getQuestionsByQuizId(@PathVariable Integer quizId) {
        return ResponseEntity.ok(questionService.getQuestionsByQuizId(quizId));
    }
}
