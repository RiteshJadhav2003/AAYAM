package com.aayam.app.assignment.repository;

import com.aayam.app.assignment.entity.Assignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AssignmentRepository extends JpaRepository<Assignment, Long> {

    List<Assignment> findByStatusOrderByCreatedAtDesc(String status);

    @Query("""
            SELECT a FROM Assignment a
            WHERE (:subject IS NULL OR LOWER(a.subject) LIKE LOWER(CONCAT('%', :subject, '%')))
              AND (:search IS NULL OR LOWER(a.title) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(a.description) LIKE LOWER(CONCAT('%', :search, '%')))
              AND (:status IS NULL OR a.status = :status)
            ORDER BY a.createdAt DESC
            """)
    List<Assignment> searchAssignments(
            @Param("subject") String subject,
            @Param("search") String search,
            @Param("status") String status
    );

    @Query("""
            SELECT a FROM Assignment a
            WHERE a.status = 'ACTIVE'
              AND (:subject IS NULL OR LOWER(a.subject) LIKE LOWER(CONCAT('%', :subject, '%')))
              AND (:search IS NULL OR LOWER(a.title) LIKE LOWER(CONCAT('%', :search, '%')))
            ORDER BY a.createdAt DESC
            """)
    List<Assignment> findActiveAssignments(
            @Param("subject") String subject,
            @Param("search") String search
    );
}
