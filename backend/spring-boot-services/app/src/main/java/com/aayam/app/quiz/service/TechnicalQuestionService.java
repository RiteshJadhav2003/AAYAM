package com.aayam.app.quiz.service;

import com.aayam.app.common.exception.BadRequestException;
import com.aayam.app.common.exception.NotFoundException;
import com.aayam.app.quiz.dto.TechnicalQuestionDto;
import com.aayam.app.quiz.dto.TechnicalQuestionResponseDto;
import com.aayam.app.quiz.entity.TechnicalQuestion;
import com.aayam.app.quiz.entity.TechnicalQuiz;
import com.aayam.app.quiz.repository.TechnicalQuestionRepository;
import com.aayam.app.quiz.repository.TechnicalQuizRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class TechnicalQuestionService {

    private final TechnicalQuestionRepository questionRepository;
    private final TechnicalQuizRepository quizRepository;
    private final ObjectMapper objectMapper;

    public TechnicalQuestionService(TechnicalQuestionRepository questionRepository,
                                     TechnicalQuizRepository quizRepository,
                                     ObjectMapper objectMapper) {
        this.questionRepository = questionRepository;
        this.quizRepository = quizRepository;
        this.objectMapper = objectMapper;
    }

    public List<TechnicalQuestionResponseDto> getQuestionsByQuizId(Integer quizId) {
        return questionRepository.findByQuizId(quizId).stream()
                .map(this::toResponseDto)
                .collect(Collectors.toList());
    }

    public TechnicalQuestionResponseDto addQuestion(TechnicalQuestionDto dto) {
        TechnicalQuiz quiz = quizRepository.findById(dto.getQuizId())
                .orElseThrow(() -> new NotFoundException("Technical quiz not found with ID: " + dto.getQuizId()));

        long existingCount = questionRepository.findByQuizId(dto.getQuizId()).size();
        if (existingCount >= quiz.getTotalQuestionsAllowed()) {
            throw new BadRequestException("This quiz already has its maximum of " + quiz.getTotalQuestionsAllowed()
                    + " questions. Increase the quiz's Max Questions setting to add more.");
        }

        TechnicalQuestion question = TechnicalQuestion.builder()
                .quiz(quiz)
                .questionText(dto.getQuestion())
                .questionType("MultipleChoice")
                .options(serializeOptions(dto))
                .correctOptionIndex(dto.getCorrectOption())
                .build();
        return toResponseDto(questionRepository.save(question));
    }

    public TechnicalQuestionResponseDto updateQuestion(Integer id, TechnicalQuestionDto dto) {
        TechnicalQuestion question = questionRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Technical question not found with ID: " + id));

        if (dto.getQuizId() != null) {
            TechnicalQuiz quiz = quizRepository.findById(dto.getQuizId())
                    .orElseThrow(() -> new NotFoundException("Technical quiz not found with ID: " + dto.getQuizId()));
            question.setQuiz(quiz);
        }
        question.setQuestionText(dto.getQuestion());
        question.setOptions(serializeOptions(dto));
        question.setCorrectOptionIndex(dto.getCorrectOption());
        return toResponseDto(questionRepository.save(question));
    }

    public void deleteQuestion(Integer id) {
        if (!questionRepository.existsById(id)) {
            throw new NotFoundException("Technical question not found with ID: " + id);
        }
        questionRepository.deleteById(id);
    }

    private String serializeOptions(TechnicalQuestionDto dto) {
        try {
            return objectMapper.writeValueAsString(dto.getOptions());
        } catch (Exception e) {
            throw new RuntimeException("Failed to serialize technical question options", e);
        }
    }

    private TechnicalQuestionResponseDto toResponseDto(TechnicalQuestion question) {
        List<String> parsedOptions;
        try {
            parsedOptions = objectMapper.readValue(question.getOptions(), new TypeReference<List<String>>() {});
        } catch (Exception e) {
            parsedOptions = Collections.emptyList();
        }
        return TechnicalQuestionResponseDto.builder()
                .id(question.getId())
                .question(question.getQuestionText())
                .options(parsedOptions)
                .correctOption(question.getCorrectOptionIndex())
                .build();
    }
}
