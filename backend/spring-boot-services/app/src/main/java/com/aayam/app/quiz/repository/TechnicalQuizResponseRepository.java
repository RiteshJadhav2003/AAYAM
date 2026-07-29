package com.aayam.app.quiz.repository;

import com.aayam.app.quiz.entity.TechnicalQuizResponse;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface TechnicalQuizResponseRepository extends JpaRepository<TechnicalQuizResponse, Integer> {
    List<TechnicalQuizResponse> findByUserId(Integer userId);
    List<TechnicalQuizResponse> findAllByOrderByStartedAtDesc();

    Optional<TechnicalQuizResponse> findFirstByTechnicalQuizIdAndUserIdAndStatus(
            Integer technicalQuizId, Integer userId, String status);

    Optional<TechnicalQuizResponse> findFirstByTechnicalQuizIdAndUserIdAndStatusOrderBySubmittedAtDesc(
            Integer technicalQuizId, Integer userId, String status);
}
