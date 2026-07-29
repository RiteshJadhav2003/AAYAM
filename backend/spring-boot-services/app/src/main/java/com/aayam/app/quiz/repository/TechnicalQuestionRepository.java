package com.aayam.app.quiz.repository;

import com.aayam.app.quiz.entity.TechnicalQuestion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TechnicalQuestionRepository extends JpaRepository<TechnicalQuestion, Integer> {
    List<TechnicalQuestion> findByQuizId(Integer quizId);
}