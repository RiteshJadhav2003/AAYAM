package com.aayam.app.quiz.controller;

import com.aayam.app.quiz.dto.TechnicalQuestionDto;
import com.aayam.app.quiz.dto.TechnicalQuestionResponseDto;
import com.aayam.app.quiz.service.TechnicalQuestionService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/technical-questions")
public class TechnicalQuestionController {

    private final TechnicalQuestionService questionService;

    public TechnicalQuestionController(TechnicalQuestionService questionService) {
        this.questionService = questionService;
    }

    @PostMapping
    public ResponseEntity<TechnicalQuestionResponseDto> addQuestion(@RequestBody TechnicalQuestionDto dto) {
        return new ResponseEntity<>(questionService.addQuestion(dto), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<TechnicalQuestionResponseDto> updateQuestion(@PathVariable Integer id,
                                                                         @RequestBody TechnicalQuestionDto dto) {
        return ResponseEntity.ok(questionService.updateQuestion(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteQuestion(@PathVariable Integer id) {
        questionService.deleteQuestion(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/quiz/{quizId}")
    public ResponseEntity<List<TechnicalQuestionResponseDto>> getQuestionsByQuizId(@PathVariable Integer quizId) {
        return ResponseEntity.ok(questionService.getQuestionsByQuizId(quizId));
    }
}
