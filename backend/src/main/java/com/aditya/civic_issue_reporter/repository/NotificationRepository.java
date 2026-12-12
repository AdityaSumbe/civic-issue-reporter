package com.aditya.civic_issue_reporter.repository;

import com.aditya.civic_issue_reporter.entity.Notification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface NotificationRepository
        extends JpaRepository<Notification, Long> {

    Page<Notification> findByUserIdOrderByCreatedAtDescIdDesc(
            Long userId,
            Pageable pageable
    );

    Page<Notification> findByUserIdAndReadFalseOrderByCreatedAtDescIdDesc(
            Long userId,
            Pageable pageable
    );

    Optional<Notification> findByIdAndUserId(
            Long id,
            Long userId
    );

    long countByUserIdAndReadFalse(Long userId);

    @Modifying(
            clearAutomatically = true,
            flushAutomatically = true
    )
    @Query("""
            UPDATE Notification n
            SET n.read = true
            WHERE n.user.id = :userId
            AND n.read = false
            """)
    int markAllAsRead(@Param("userId") Long userId);
}