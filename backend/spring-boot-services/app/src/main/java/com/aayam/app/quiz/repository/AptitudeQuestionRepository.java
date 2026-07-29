package com.aayam.app.quiz.repository;

import com.aayam.app.quiz.entity.AptitudeQuestion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AptitudeQuestionRepository extends JpaRepository<AptitudeQuestion, Integer> {
    List<AptitudeQuestion> findByQuizId(Integer quizId);
}