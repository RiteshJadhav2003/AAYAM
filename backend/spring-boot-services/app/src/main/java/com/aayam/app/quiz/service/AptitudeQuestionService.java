package com.aayam.app.quiz.service;

import com.aayam.app.common.exception.BadRequestException;
import com.aayam.app.common.exception.NotFoundException;
import com.aayam.app.quiz.dto.AptitudeQuestionDto;
import com.aayam.app.quiz.entity.AptitudeQuestion;
import com.aayam.app.quiz.entity.AptitudeQuiz;
import com.aayam.app.quiz.repository.AptitudeQuestionRepository;
import com.aayam.app.quiz.repository.AptitudeQuizRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AptitudeQuestionService {

    private final AptitudeQuestionRepository questionRepository;
    private final AptitudeQuizRepository quizRepository;

    public AptitudeQuestionService(AptitudeQuestionRepository questionRepository,
                                    AptitudeQuizRepository quizRepository) {
        this.questionRepository = questionRepository;
        this.quizRepository = quizRepository;
    }

    public List<AptitudeQuestion> getQuestionsByQuizId(Integer quizId) {
        return questionRepository.findByQuizId(quizId);
    }

    public AptitudeQuestion addQuestion(AptitudeQuestionDto dto) {
        AptitudeQuiz quiz = quizRepository.findById(dto.getAptitudeQuizId())
                .orElseThrow(() -> new NotFoundException("Aptitude quiz not found with ID: " + dto.getAptitudeQuizId()));

        long existingCount = questionRepository.findByQuizId(dto.getAptitudeQuizId()).size();
        if (existingCount >= quiz.getTotalQuestionsAllowed()) {
            throw new BadRequestException("This quiz already has its maximum of " + quiz.getTotalQuestionsAllowed()
                    + " questions. Increase the quiz's Max Questions setting to add more.");
        }

        AptitudeQuestion question = AptitudeQuestion.builder()
                .quiz(quiz)
                .questionText(dto.getQuestionText())
                .questionType(dto.getQuestionType() != null ? dto.getQuestionType() : "MultipleChoice")
                .options(dto.getOptions())
                .build();
        return questionRepository.save(question);
    }

    public AptitudeQuestion updateQuestion(Integer id, AptitudeQuestionDto dto) {
        AptitudeQuestion question = questionRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Aptitude question not found with ID: " + id));

        if (dto.getAptitudeQuizId() != null) {
            AptitudeQuiz quiz = quizRepository.findById(dto.getAptitudeQuizId())
                    .orElseThrow(() -> new NotFoundException("Aptitude quiz not found with ID: " + dto.getAptitudeQuizId()));
            question.setQuiz(quiz);
        }
        question.setQuestionText(dto.getQuestionText());
        question.setQuestionType(dto.getQuestionType() != null ? dto.getQuestionType() : question.getQuestionType());
        question.setOptions(dto.getOptions());
        return questionRepository.save(question);
    }

    public void deleteQuestion(Integer id) {
        if (!questionRepository.existsById(id)) {
            throw new NotFoundException("Aptitude question not found with ID: " + id);
        }
        questionRepository.deleteById(id);
    }
}
