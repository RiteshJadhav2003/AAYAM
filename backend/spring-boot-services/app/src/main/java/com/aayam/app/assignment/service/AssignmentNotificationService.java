package com.aayam.app.assignment.service;

import com.aayam.app.assignment.entity.AssignmentNotification;
import com.aayam.app.assignment.repository.AssignmentNotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AssignmentNotificationService {

    private final AssignmentNotificationRepository notificationRepository;

    @Transactional
    public AssignmentNotification sendNotification(Integer userId, String title, String message, String type, Long assignmentId) {
        AssignmentNotification notification = AssignmentNotification.builder()
                .userId(userId)
                .title(title)
                .message(message)
                .type(type)
                .assignmentId(assignmentId)
                .isRead(false)
                .build();
        return notificationRepository.save(notification);
    }

    @Transactional(readOnly = true)
    public List<AssignmentNotification> getUserNotifications(Integer userId) {
        return notificationRepository.findNotificationsForUser(userId);
    }

    @Transactional(readOnly = true)
    public long getUnreadCount(Integer userId) {
        return notificationRepository.countUnreadNotificationsForUser(userId);
    }

    @Transactional
    public void markAsRead(Long notificationId) {
        notificationRepository.findById(notificationId).ifPresent(n -> {
            n.setIsRead(true);
            notificationRepository.save(n);
        });
    }

    @Transactional
    public void markAllAsRead(Integer userId) {
        notificationRepository.markAllReadForUser(userId);
    }
}
