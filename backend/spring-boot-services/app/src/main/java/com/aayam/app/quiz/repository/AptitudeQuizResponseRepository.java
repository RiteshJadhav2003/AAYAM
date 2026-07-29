package com.aayam.app.quiz.repository;

import com.aayam.app.quiz.entity.AptitudeQuizResponse;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface AptitudeQuizResponseRepository extends JpaRepository<AptitudeQuizResponse, Integer> {
    List<AptitudeQuizResponse> findByUserId(Integer userId);
    List<AptitudeQuizResponse> findAllByOrderByStartedAtDesc();

    Optional<AptitudeQuizResponse> findFirstByAptitudeQuizIdAndUserIdAndStatus(
            Integer aptitudeQuizId, Integer userId, String status);

    Optional<AptitudeQuizResponse> findFirstByAptitudeQuizIdAndUserIdAndStatusOrderBySubmittedAtDesc(
            Integer aptitudeQuizId, Integer userId, String status);
}
