package com.aayam.app.assignment.repository;

import com.aayam.app.assignment.entity.AssignmentSubmission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AssignmentSubmissionRepository extends JpaRepository<AssignmentSubmission, Long> {

    Optional<AssignmentSubmission> findByAssignment_AssignmentIdAndStudentId(Long assignmentId, Integer studentId);

    List<AssignmentSubmission> findByStudentIdOrderByUploadedAtDesc(Integer studentId);

    List<AssignmentSubmission> findByAssignment_AssignmentId(Long assignmentId);

    @Query("""
            SELECT s FROM AssignmentSubmission s
            WHERE (:assignmentId IS NULL OR s.assignment.assignmentId = :assignmentId)
              AND (:status IS NULL OR s.submissionStatus = :status)
            ORDER BY s.submittedAt DESC, s.uploadedAt DESC
            """)
    List<AssignmentSubmission> filterSubmissions(
            @Param("assignmentId") Long assignmentId,
            @Param("status") String status
    );

    long countBySubmissionStatus(String status);

    long countByAssignment_AssignmentIdAndSubmissionStatus(Long assignmentId, String status);

    @Query("SELECT COUNT(DISTINCT s.studentId) FROM AssignmentSubmission s WHERE s.submissionStatus IN ('SUBMITTED', 'EVALUATED', 'LATE_SUBMISSION', 'PENDING_EVALUATION', 'AI_EVALUATION_IN_PROGRESS')")
    long countDistinctStudentsSubmitted();
}
