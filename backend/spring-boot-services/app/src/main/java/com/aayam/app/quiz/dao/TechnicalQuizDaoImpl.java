package com.aayam.app.quiz.dao; // Updated package line

import com.aayam.app.quiz.entity.TechnicalQuiz;
import com.aayam.app.quiz.entity.TechnicalQuizResponse;
import com.aayam.app.quiz.repository.TechnicalQuizRepository;
import com.aayam.app.quiz.repository.TechnicalQuizResponseRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public class TechnicalQuizDaoImpl implements TechnicalQuizDao {

    private final TechnicalQuizRepository quizRepository;
    private final TechnicalQuizResponseRepository responseRepository;

    public TechnicalQuizDaoImpl(TechnicalQuizRepository quizRepository, 
                               TechnicalQuizResponseRepository responseRepository) {
        this.quizRepository = quizRepository;
        this.responseRepository = responseRepository;
    }

    @Override
    public List<TechnicalQuiz> findAll() {
        return quizRepository.findAll();
    }

    @Override
    public Optional<TechnicalQuiz> findById(Integer id) {
        return quizRepository.findById(id);
    }

    @Override
    public TechnicalQuizResponse saveResponse(TechnicalQuizResponse response) {
        return responseRepository.save(response);
    }
}