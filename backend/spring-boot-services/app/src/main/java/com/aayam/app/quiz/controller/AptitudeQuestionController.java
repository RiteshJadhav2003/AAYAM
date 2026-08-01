package com.aayam.app.quiz.controller;

import com.aayam.app.quiz.dto.AptitudeQuestionDto;
import com.aayam.app.quiz.dto.AptitudeQuestionResponseDto;
import com.aayam.app.quiz.service.AptitudeQuestionService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

// Mirrors TechnicalQuestionController exactly - same routes/verbs, just for
// Aptitude quizzes. Moved from the old shared /api/admin/questions path to
// its own dedicated /api/admin/aptitude-questions, matching how Technical's
// question endpoints already have their own dedicated path.
@RestController
@RequestMapping("/api/admin/aptitude-questions")
public class AptitudeQuestionController {

    private final AptitudeQuestionService questionService;

    public AptitudeQuestionController(AptitudeQuestionService questionService) {
        this.questionService = questionService;
    }

    @PostMapping
    public ResponseEntity<AptitudeQuestionResponseDto> addQuestion(@RequestBody AptitudeQuestionDto dto) {
        return new ResponseEntity<>(questionService.addQuestion(dto), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<AptitudeQuestionResponseDto> updateQuestion(@PathVariable Integer id,
                                                                        @RequestBody AptitudeQuestionDto dto) {
        return ResponseEntity.ok(questionService.updateQuestion(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteQuestion(@PathVariable Integer id) {
        questionService.deleteQuestion(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/quiz/{quizId}")
    public ResponseEntity<List<AptitudeQuestionResponseDto>> getQuestionsByQuizId(@PathVariable Integer quizId) {
        return ResponseEntity.ok(questionService.getQuestionsByQuizId(quizId));
    }
}
