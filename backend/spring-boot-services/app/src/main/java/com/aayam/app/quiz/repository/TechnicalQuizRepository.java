package com.aayam.app.quiz.repository;

import com.aayam.app.quiz.entity.TechnicalQuiz;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface TechnicalQuizRepository extends JpaRepository<TechnicalQuiz, Integer> {
}