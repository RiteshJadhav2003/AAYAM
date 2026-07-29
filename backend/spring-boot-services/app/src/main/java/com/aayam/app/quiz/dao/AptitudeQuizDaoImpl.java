package com.aayam.app.quiz.dao;

import com.aayam.app.quiz.entity.AptitudeQuiz;
import com.aayam.app.quiz.entity.AptitudeQuizResponse;
import com.aayam.app.quiz.repository.AptitudeQuizRepository;
import com.aayam.app.quiz.repository.AptitudeQuizResponseRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public class AptitudeQuizDaoImpl implements AptitudeQuizDao {

    private final AptitudeQuizRepository quizRepository;
    private final AptitudeQuizResponseRepository responseRepository;

    public AptitudeQuizDaoImpl(AptitudeQuizRepository quizRepository, 
                               AptitudeQuizResponseRepository responseRepository) {
        this.quizRepository = quizRepository;
        this.responseRepository = responseRepository;
    }

    @Override
    public List<AptitudeQuiz> findAll() {
        return quizRepository.findAll();
    }

    @Override
    public Optional<AptitudeQuiz> findById(Integer id) {
        return quizRepository.findById(id);
    }

    @Override
    public AptitudeQuizResponse saveResponse(AptitudeQuizResponse response) {
        return responseRepository.save(response);
    }
}