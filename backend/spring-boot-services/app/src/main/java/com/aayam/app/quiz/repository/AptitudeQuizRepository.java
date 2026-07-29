package com.aayam.app.quiz.repository;

import com.aayam.app.quiz.entity.AptitudeQuiz;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AptitudeQuizRepository extends JpaRepository<AptitudeQuiz, Integer> {
}