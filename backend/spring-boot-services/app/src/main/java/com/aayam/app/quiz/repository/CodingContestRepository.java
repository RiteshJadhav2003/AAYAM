package com.aayam.app.quiz.repository;

import com.aayam.app.quiz.entity.CodingContest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CodingContestRepository extends JpaRepository<CodingContest, Integer> {
}
