package com.aditya.civic_issue_reporter.repository;

import com.aditya.civic_issue_reporter.dto.CategoryIssueCountResponse;
import com.aditya.civic_issue_reporter.entity.Issue;
import com.aditya.civic_issue_reporter.entity.IssueStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import com.aditya.civic_issue_reporter.dto.DepartmentIssueCountResponse;
import org.springframework.data.jpa.repository.Query;
import com.aditya.civic_issue_reporter.entity.IssuePriority;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface IssueRepository extends JpaRepository<Issue, Long>, JpaSpecificationExecutor<Issue> {

    Optional<Issue> findByIssueNumber(String issueNumber);

    boolean existsByIssueNumber(String issueNumber);

    List<Issue> findByReportedById(Long userId);

    Page<Issue> findByReportedById(Long userId, Pageable pageable);

    Page<Issue> findByTitleContainingIgnoreCaseOrDescriptionContainingIgnoreCaseOrIssueNumberContainingIgnoreCase(
            String title,
            String description,
            String issueNumber,
            Pageable pageable
    );

    long countByStatus(IssueStatus status);

    @Query("""
        SELECT i FROM Issue i
        WHERE i.dueAt < CURRENT_TIMESTAMP
        AND i.status IN (
            com.aditya.civic_issue_reporter.entity.IssueStatus.OPEN,
            com.aditya.civic_issue_reporter.entity.IssueStatus.ASSIGNED,
            com.aditya.civic_issue_reporter.entity.IssueStatus.IN_PROGRESS,
            com.aditya.civic_issue_reporter.entity.IssueStatus.REOPENED
        )
        """)
    Page<Issue> findOverdueIssues(Pageable pageable);

    @Query("""
    SELECT i FROM Issue i
    WHERE i.dueAt < CURRENT_TIMESTAMP
    AND i.escalated = false
    AND i.status NOT IN (
        com.aditya.civic_issue_reporter.entity.IssueStatus.RESOLVED,
        com.aditya.civic_issue_reporter.entity.IssueStatus.VERIFIED,
        com.aditya.civic_issue_reporter.entity.IssueStatus.REJECTED
    )
    """)
    List<Issue> findIssuesForEscalation();

    @Query("""
    SELECT new com.aditya.civic_issue_reporter.dto.CategoryIssueCountResponse(
        c.id,
        c.name,
        COUNT(i)
    )
    FROM Issue i
    JOIN i.category c
    GROUP BY c.id, c.name
    ORDER BY COUNT(i) DESC
    """)
    List<CategoryIssueCountResponse> countIssuesByCategory();

    @Query("""
    SELECT new com.aditya.civic_issue_reporter.dto.DepartmentIssueCountResponse(
        d.id,
        d.name,
        COUNT(i)
    )
    FROM Issue i
    LEFT JOIN i.department d
    GROUP BY d.id, d.name
    ORDER BY COUNT(i) DESC
    """)
    List<DepartmentIssueCountResponse> countIssuesByDepartment();

    long countByAssignedToIdAndStatusNotIn(
            Long officerId,
            List<IssueStatus> excludedStatuses
    );

    boolean existsByAssignedToIdAndCategoryIdAndStatusNotIn(
            Long officerId,
            Long categoryId,
            List<IssueStatus> excludedStatuses
    );

    boolean existsByDepartmentIdAndStatusNotIn(
            Long departmentId,
            List<IssueStatus> statuses
    );

    boolean existsByCategoryId(Long categoryId);

    // ================= DASHBOARD QUERIES =================

// Admin dashboard

    long countByStatusIn(List<IssueStatus> statuses);

    long countByPriority(IssuePriority priority);

    long countByDueAtBeforeAndStatusIn(
            LocalDateTime dueAt,
            List<IssueStatus> statuses
    );

    long countByEscalatedTrueAndStatusIn(
            List<IssueStatus> statuses
    );

// Officer dashboard

    long countByAssignedToId(Long officerId);

    long countByAssignedToIdAndStatus(
            Long officerId,
            IssueStatus status
    );

    long countByAssignedToIdAndStatusIn(
            Long officerId,
            List<IssueStatus> statuses
    );

    long countByAssignedToIdAndDueAtBeforeAndStatusIn(
            Long officerId,
            LocalDateTime dueAt,
            List<IssueStatus> statuses
    );

// Citizen dashboard

    long countByReportedById(Long citizenId);

    long countByReportedByIdAndStatus(
            Long citizenId,
            IssueStatus status
    );

    long countByReportedByIdAndStatusIn(
            Long citizenId,
            List<IssueStatus> statuses
    );

// Analytics

    @Query(value = """
    SELECT AVG(
        EXTRACT(EPOCH FROM (resolved_at - created_at))
        / 3600.0
    )
    FROM issues
    WHERE resolved_at IS NOT NULL
    AND resolved_at >= created_at
    AND status IN ('RESOLVED', 'VERIFIED')
    """, nativeQuery = true)
    Double calculateAverageResolutionHours();

    boolean existsByImageUrlAndReportedById(
            String imageUrl,
            Long userId
    );

    boolean existsByImageUrlAndAssignedToId(
            String imageUrl,
            Long officerId
    );

    boolean existsByImageUrl(String imageUrl);

}