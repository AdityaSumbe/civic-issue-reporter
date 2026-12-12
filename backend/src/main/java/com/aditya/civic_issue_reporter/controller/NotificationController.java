package com.aditya.civic_issue_reporter.controller;

import com.aditya.civic_issue_reporter.entity.User;
import com.aditya.civic_issue_reporter.repository.UserRepository;
import com.aditya.civic_issue_reporter.services.NotificationService;
import com.aditya.civic_issue_reporter.dto.NotificationResponse;
import com.aditya.civic_issue_reporter.exception.ResourceNotFoundException;
import io.swagger.v3.oas.annotations.tags.Tag;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@Tag(
        name = "Notification Management",
        description = "User notifications, unread notification count and notification read status management"
)
public class NotificationController {

    private final NotificationService notificationService;
    private final UserRepository userRepository;

    public NotificationController(
            NotificationService notificationService,
            UserRepository userRepository
    ) {
        this.notificationService = notificationService;
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<Page<NotificationResponse>> getMyNotifications(
            Authentication authentication,
            @PageableDefault(size = 10) Pageable pageable
    ) {

        Long userId = getAuthenticatedUserId(authentication);

        return ResponseEntity.ok(
                notificationService.getUserNotifications(
                        userId,
                        pageable
                )
        );
    }

    @GetMapping("/unread")
    public ResponseEntity<Page<NotificationResponse>> getUnreadNotifications(
            Authentication authentication,
            @PageableDefault(size = 10) Pageable pageable
    ) {

        Long userId = getAuthenticatedUserId(authentication);

        return ResponseEntity.ok(
                notificationService.getUnreadNotifications(
                        userId,
                        pageable
                )
        );
    }

    @GetMapping("/unread/count")
    public ResponseEntity<Map<String, Long>> getUnreadCount(
            Authentication authentication
    ) {

        Long userId = getAuthenticatedUserId(authentication);

        long unreadCount =
                notificationService.getUnreadCount(userId);

        return ResponseEntity.ok(
                Map.of("unreadCount", unreadCount)
        );
    }

    @PatchMapping("/{id}/read")
    public ResponseEntity<NotificationResponse> markAsRead(
            @PathVariable Long id,
            Authentication authentication
    ) {

        Long userId = getAuthenticatedUserId(authentication);

        return ResponseEntity.ok(
                notificationService.markAsRead(id, userId)
        );
    }

    @PatchMapping("/read-all")
    public ResponseEntity<Map<String, Integer>> markAllAsRead(
            Authentication authentication
    ) {

        Long userId = getAuthenticatedUserId(authentication);

        int updatedCount =
                notificationService.markAllAsRead(userId);

        return ResponseEntity.ok(
                Map.of("updatedCount", updatedCount)
        );
    }

    private Long getAuthenticatedUserId(
            Authentication authentication
    ) {

        User user = userRepository
                .findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found"
                        )
                );

        return user.getId();
    }
}