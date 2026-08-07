package com.aayam.app.coding.repository;

import com.aayam.app.coding.entity.CodingQuizResponse;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CodingQuizResponseRepository extends JpaRepository<CodingQuizResponse, Integer> {
    List<CodingQuizResponse> findByCodingContestIdAndUserId(Integer codingContestId, Integer userId);

    Optional<CodingQuizResponse> findFirstByCodingContestIdAndUserIdAndStatus(Integer contestId, Integer userId, String status);

    Optional<CodingQuizResponse> findFirstByCodingContestIdAndUserIdAndStatusOrderBySubmittedAtDesc(Integer contestId, Integer userId, String status);

    List<CodingQuizResponse> findByUserId(Integer userId);

    List<CodingQuizResponse> findAllByOrderByStartedAtDesc();
}
