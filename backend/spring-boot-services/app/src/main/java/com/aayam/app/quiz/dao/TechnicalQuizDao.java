package com.aayam.app.quiz.dao;

import com.aayam.app.quiz.entity.TechnicalQuiz;
import com.aayam.app.quiz.entity.TechnicalQuizResponse;
import java.util.List;
import java.util.Optional;

public interface TechnicalQuizDao {
    List<TechnicalQuiz> findAll();
    Optional<TechnicalQuiz> findById(Integer id);
    TechnicalQuizResponse saveResponse(TechnicalQuizResponse response);
}