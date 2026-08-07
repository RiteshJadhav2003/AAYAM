package com.aayam.app.coding.repository;

import com.aayam.app.coding.entity.CodingContest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CodingContestRepository extends JpaRepository<CodingContest, Integer> {
}
