package com.aayam.app.quiz.service;

import com.aayam.app.common.exception.BadRequestException;
import com.aayam.app.common.exception.NotFoundException;
import com.aayam.app.quiz.dto.AptitudeQuestionDto;
import com.aayam.app.quiz.dto.AptitudeQuestionResponseDto;
import com.aayam.app.quiz.entity.AptitudeQuestion;
import com.aayam.app.quiz.entity.AptitudeQuiz;
import com.aayam.app.quiz.repository.AptitudeQuestionRepository;
import com.aayam.app.quiz.repository.AptitudeQuizRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

// Mirrors TechnicalQuestionService exactly - same objective single-correct-
// option MCQ pattern, just for Aptitude quizzes instead of Technical ones.
@Service
public class AptitudeQuestionService {

    private final AptitudeQuestionRepository questionRepository;
    private final AptitudeQuizRepository quizRepository;
    private final ObjectMapper objectMapper;

    public AptitudeQuestionService(AptitudeQuestionRepository questionRepository,
                                    AptitudeQuizRepository quizRepository,
                                    ObjectMapper objectMapper) {
        this.questionRepository = questionRepository;
        this.quizRepository = quizRepository;
        this.objectMapper = objectMapper;
    }

    public List<AptitudeQuestionResponseDto> getQuestionsByQuizId(Integer quizId) {
        return questionRepository.findByQuizId(quizId).stream()
                .map(this::toResponseDto)
                .collect(Collectors.toList());
    }

    public AptitudeQuestionResponseDto addQuestion(AptitudeQuestionDto dto) {
        AptitudeQuiz quiz = quizRepository.findById(dto.getQuizId())
                .orElseThrow(() -> new NotFoundException("Aptitude quiz not found with ID: " + dto.getQuizId()));

        long existingCount = questionRepository.findByQuizId(dto.getQuizId()).size();
        if (existingCount >= quiz.getTotalQuestionsAllowed()) {
            throw new BadRequestException("This quiz already has its maximum of " + quiz.getTotalQuestionsAllowed()
                    + " questions. Increase the quiz's Max Questions setting to add more.");
        }

        AptitudeQuestion question = AptitudeQuestion.builder()
                .quiz(quiz)
                .questionText(dto.getQuestion())
                .questionType("MultipleChoice")
                .options(serializeOptions(dto))
                .correctOptionIndex(dto.getCorrectOption())
                .build();
        return toResponseDto(questionRepository.save(question));
    }

    public AptitudeQuestionResponseDto updateQuestion(Integer id, AptitudeQuestionDto dto) {
        AptitudeQuestion question = questionRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Aptitude question not found with ID: " + id));

        if (dto.getQuizId() != null) {
            AptitudeQuiz quiz = quizRepository.findById(dto.getQuizId())
                    .orElseThrow(() -> new NotFoundException("Aptitude quiz not found with ID: " + dto.getQuizId()));
            question.setQuiz(quiz);
        }
        question.setQuestionText(dto.getQuestion());
        question.setOptions(serializeOptions(dto));
        question.setCorrectOptionIndex(dto.getCorrectOption());
        return toResponseDto(questionRepository.save(question));
    }

    public void deleteQuestion(Integer id) {
        if (!questionRepository.existsById(id)) {
            throw new NotFoundException("Aptitude question not found with ID: " + id);
        }
        questionRepository.deleteById(id);
    }

    private String serializeOptions(AptitudeQuestionDto dto) {
        try {
            return objectMapper.writeValueAsString(dto.getOptions());
        } catch (Exception e) {
            throw new RuntimeException("Failed to serialize aptitude question options", e);
        }
    }

    private AptitudeQuestionResponseDto toResponseDto(AptitudeQuestion question) {
        List<String> parsedOptions;
        try {
            parsedOptions = objectMapper.readValue(question.getOptions(), new TypeReference<List<String>>() {});
        } catch (Exception e) {
            parsedOptions = Collections.emptyList();
        }
        return AptitudeQuestionResponseDto.builder()
                .id(question.getId())
                .question(question.getQuestionText())
                .options(parsedOptions)
                .correctOption(question.getCorrectOptionIndex())
                .build();
    }
}
