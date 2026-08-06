package com.aayam.app.assignment.repository;

import com.aayam.app.assignment.entity.AssignmentNotification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AssignmentNotificationRepository extends JpaRepository<AssignmentNotification, Long> {

    @Query("""
            SELECT n FROM AssignmentNotification n
            WHERE n.userId = :userId OR n.userId = 0
            ORDER BY n.createdAt DESC
            """)
    List<AssignmentNotification> findNotificationsForUser(@Param("userId") Integer userId);

    @Query("""
            SELECT COUNT(n) FROM AssignmentNotification n
            WHERE (n.userId = :userId OR n.userId = 0) AND n.isRead = false
            """)
    long countUnreadNotificationsForUser(@Param("userId") Integer userId);

    @Modifying
    @Query("UPDATE AssignmentNotification n SET n.isRead = true WHERE (n.userId = :userId OR n.userId = 0)")
    void markAllReadForUser(@Param("userId") Integer userId);
}
