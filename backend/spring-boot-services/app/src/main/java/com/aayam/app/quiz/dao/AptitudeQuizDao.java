package com.aayam.app.quiz.dao;

import com.aayam.app.quiz.entity.AptitudeQuiz;
import com.aayam.app.quiz.entity.AptitudeQuizResponse;
import java.util.List;
import java.util.Optional;

public interface AptitudeQuizDao {
    List<AptitudeQuiz> findAll();
    Optional<AptitudeQuiz> findById(Integer id);
    AptitudeQuizResponse saveResponse(AptitudeQuizResponse response);
}