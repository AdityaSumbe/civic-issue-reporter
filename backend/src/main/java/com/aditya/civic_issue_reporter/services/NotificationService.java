package com.aditya.civic_issue_reporter.services;

import com.aditya.civic_issue_reporter.entity.Notification;
import com.aditya.civic_issue_reporter.entity.User;
import com.aditya.civic_issue_reporter.repository.NotificationRepository;
import com.aditya.civic_issue_reporter.dto.NotificationResponse;
import com.aditya.civic_issue_reporter.exception.BadRequestException;
import com.aditya.civic_issue_reporter.exception.ResourceNotFoundException;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationService(
            NotificationRepository notificationRepository
    ) {
        this.notificationRepository = notificationRepository;
    }

    @Transactional
    public Notification createNotification(
            User user,
            String message
    ) {

        if (user == null || user.getId() == null) {
            throw new BadRequestException(
                    "Notification recipient is required"
            );
        }

        if (message == null || message.isBlank()) {
            throw new BadRequestException(
                    "Notification message is required"
            );
        }

        String trimmedMessage = message.trim();

        if (trimmedMessage.length() > 255) {
            throw new BadRequestException(
                    "Notification message must not exceed 255 characters"
            );
        }

        Notification notification = new Notification();

        notification.setUser(user);
        notification.setMessage(trimmedMessage);
        notification.setRead(false);

        return notificationRepository.save(notification);
    }

    @Transactional(readOnly = true)
    public Page<NotificationResponse> getUserNotifications(
            Long userId,
            Pageable pageable
    ) {

        return notificationRepository
                .findByUserIdOrderByCreatedAtDescIdDesc(
                        userId,
                        normalizePageable(pageable)
                )
                .map(this::toNotificationResponse);
    }

    @Transactional(readOnly = true)
    public Page<NotificationResponse> getUnreadNotifications(
            Long userId,
            Pageable pageable
    ) {

        return notificationRepository
                .findByUserIdAndReadFalseOrderByCreatedAtDescIdDesc(
                        userId,
                        normalizePageable(pageable)
                )
                .map(this::toNotificationResponse);
    }

    @Transactional(readOnly = true)
    public long getUnreadCount(Long userId) {

        return notificationRepository
                .countByUserIdAndReadFalse(userId);
    }

    @Transactional
    public NotificationResponse markAsRead(
            Long notificationId,
            Long userId
    ) {

        Notification notification = notificationRepository
                .findByIdAndUserId(notificationId, userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Notification not found"
                        )
                );

        if (!notification.isRead()) {
            notification.setRead(true);
        }

        return toNotificationResponse(notification);
    }

    @Transactional
    public int markAllAsRead(Long userId) {

        return notificationRepository.markAllAsRead(userId);
    }

    private Pageable normalizePageable(Pageable pageable) {

        return PageRequest.of(
                pageable.getPageNumber(),
                Math.min(pageable.getPageSize(), 100)
        );
    }

    private NotificationResponse toNotificationResponse(
            Notification notification
    ) {

        NotificationResponse response = new NotificationResponse();

        response.setId(notification.getId());
        response.setUserId(notification.getUser().getId());
        response.setMessage(notification.getMessage());
        response.setRead(notification.isRead());
        response.setCreatedAt(notification.getCreatedAt());

        return response;
    }
}