package com.aayam.app.coding.repository;

import com.aayam.app.coding.entity.CodingQuestion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CodingQuestionRepository extends JpaRepository<CodingQuestion, Integer> {
    List<CodingQuestion> findByContestId(Integer contestId);
    int countByContestId(Integer contestId);
}
