package com.aayam.app.assignment.repository;

import com.aayam.app.assignment.entity.AssignmentEvaluation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AssignmentEvaluationRepository extends JpaRepository<AssignmentEvaluation, Long> {

    Optional<AssignmentEvaluation> findBySubmission_SubmissionId(Long submissionId);

    List<AssignmentEvaluation> findByEvaluationStatus(String evaluationStatus);

    @Query("""
            SELECT e FROM AssignmentEvaluation e
            JOIN FETCH e.submission s
            JOIN FETCH s.assignment a
            WHERE e.evaluationStatus = 'PUBLISHED'
            """)
    List<AssignmentEvaluation> findAllPublishedEvaluations();
}
