package com.aditya.civic_issue_reporter.services;

import com.aditya.civic_issue_reporter.dto.AdminDashboardResponse;
import com.aditya.civic_issue_reporter.dto.OfficerDashboardResponse;
import com.aditya.civic_issue_reporter.dto.CitizenDashboardResponse;
import com.aditya.civic_issue_reporter.entity.IssueStatus;
import com.aditya.civic_issue_reporter.entity.IssuePriority;
import com.aditya.civic_issue_reporter.entity.UserRole;
import com.aditya.civic_issue_reporter.repository.IssueRepository;
import com.aditya.civic_issue_reporter.repository.UserRepository;
import com.aditya.civic_issue_reporter.repository.DepartmentRepository;
import com.aditya.civic_issue_reporter.repository.NotificationRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.ToLongFunction;

@Service
@Transactional(readOnly = true)
public class DashboardService {

    private final IssueRepository issueRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final NotificationRepository notificationRepository;

    private static final List<IssueStatus> ACTIVE_STATUSES = List.of(
            IssueStatus.OPEN,
            IssueStatus.ASSIGNED,
            IssueStatus.IN_PROGRESS,
            IssueStatus.REOPENED
    );

    private static final List<IssueStatus> RESOLVED_STATUSES = List.of(
            IssueStatus.RESOLVED,
            IssueStatus.VERIFIED
    );

    private static final List<IssueStatus> PENDING_STATUSES = List.of(
            IssueStatus.ASSIGNED,
            IssueStatus.REOPENED
    );

    public DashboardService(
            IssueRepository issueRepository,
            UserRepository userRepository,
            DepartmentRepository departmentRepository,
            NotificationRepository notificationRepository
    ) {
        this.issueRepository = issueRepository;
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
        this.notificationRepository = notificationRepository;
    }

    // ================= ADMIN DASHBOARD =================

    public AdminDashboardResponse getAdminDashboard(Long adminId) {

        Map<String, Long> statusDistribution =
                buildStatusDistribution(issueRepository::countByStatus);

        long totalIssues = statusDistribution.values()
                .stream()
                .mapToLong(Long::longValue)
                .sum();

        long activeIssues =
                countStatuses(statusDistribution, ACTIVE_STATUSES);

        long resolvedIssues =
                countStatuses(statusDistribution, RESOLVED_STATUSES);

        long overdueIssues =
                issueRepository.countByDueAtBeforeAndStatusIn(
                        LocalDateTime.now(),
                        ACTIVE_STATUSES
                );

        long escalatedIssues =
                issueRepository.countByEscalatedTrueAndStatusIn(
                        ACTIVE_STATUSES
                );

        Map<String, Long> priorityDistribution = new LinkedHashMap<>();

        for (IssuePriority priority : IssuePriority.values()) {
            priorityDistribution.put(
                    priority.name(),
                    issueRepository.countByPriority(priority)
            );
        }

        Double averageResolutionHours =
                issueRepository.calculateAverageResolutionHours();

        if (averageResolutionHours != null) {
            averageResolutionHours = round(averageResolutionHours);
        }

        return new AdminDashboardResponse(
                totalIssues,
                activeIssues,
                resolvedIssues,
                statusDistribution.get(IssueStatus.VERIFIED.name()),
                statusDistribution.get(IssueStatus.REJECTED.name()),
                overdueIssues,
                escalatedIssues,

                userRepository.countByRole(UserRole.CITIZEN),
                userRepository.countByRole(UserRole.OFFICER),
                userRepository.countByRole(UserRole.ADMIN),
                departmentRepository.count(),

                notificationRepository.countByUserIdAndReadFalse(adminId),

                calculateResolutionRate(resolvedIssues, totalIssues),
                averageResolutionHours,

                statusDistribution,
                priorityDistribution,

                issueRepository.countIssuesByCategory(),
                issueRepository.countIssuesByDepartment()
        );
    }

    // ================= OFFICER DASHBOARD =================

    public OfficerDashboardResponse getOfficerDashboard(Long officerId) {

        Map<String, Long> statusDistribution =
                buildStatusDistribution(
                        status -> issueRepository
                                .countByAssignedToIdAndStatus(officerId, status)
                );

        long totalAssignedIssues = statusDistribution.values()
                .stream()
                .mapToLong(Long::longValue)
                .sum();

        long activeIssues =
                countStatuses(statusDistribution, ACTIVE_STATUSES);

        long pendingIssues =
                countStatuses(statusDistribution, PENDING_STATUSES);

        long resolvedIssues =
                countStatuses(statusDistribution, RESOLVED_STATUSES);

        long overdueIssues =
                issueRepository.countByAssignedToIdAndDueAtBeforeAndStatusIn(
                        officerId,
                        LocalDateTime.now(),
                        ACTIVE_STATUSES
                );

        return new OfficerDashboardResponse(
                totalAssignedIssues,
                activeIssues,
                pendingIssues,
                statusDistribution.get(IssueStatus.IN_PROGRESS.name()),
                resolvedIssues,
                statusDistribution.get(IssueStatus.VERIFIED.name()),
                statusDistribution.get(IssueStatus.REJECTED.name()),
                overdueIssues,

                notificationRepository.countByUserIdAndReadFalse(officerId),

                calculateResolutionRate(resolvedIssues, totalAssignedIssues),

                statusDistribution
        );
    }

    // ================= CITIZEN DASHBOARD =================

    public CitizenDashboardResponse getCitizenDashboard(Long citizenId) {

        Map<String, Long> statusDistribution =
                buildStatusDistribution(
                        status -> issueRepository
                                .countByReportedByIdAndStatus(citizenId, status)
                );

        long totalReportedIssues = statusDistribution.values()
                .stream()
                .mapToLong(Long::longValue)
                .sum();

        long activeIssues =
                countStatuses(statusDistribution, ACTIVE_STATUSES);

        long resolvedIssues =
                countStatuses(statusDistribution, RESOLVED_STATUSES);

        return new CitizenDashboardResponse(
                totalReportedIssues,
                activeIssues,
                statusDistribution.get(IssueStatus.OPEN.name()),
                statusDistribution.get(IssueStatus.ASSIGNED.name()),
                statusDistribution.get(IssueStatus.IN_PROGRESS.name()),
                resolvedIssues,
                statusDistribution.get(IssueStatus.VERIFIED.name()),
                statusDistribution.get(IssueStatus.REOPENED.name()),
                statusDistribution.get(IssueStatus.REJECTED.name()),

                notificationRepository.countByUserIdAndReadFalse(citizenId),

                statusDistribution
        );
    }

    // ================= HELPER METHODS =================

    private Map<String, Long> buildStatusDistribution(
            ToLongFunction<IssueStatus> counter
    ) {
        Map<String, Long> distribution = new LinkedHashMap<>();

        for (IssueStatus status : IssueStatus.values()) {
            distribution.put(
                    status.name(),
                    counter.applyAsLong(status)
            );
        }

        return distribution;
    }

    private long countStatuses(
            Map<String, Long> distribution,
            List<IssueStatus> statuses
    ) {
        return statuses.stream()
                .mapToLong(status ->
                        distribution.getOrDefault(status.name(), 0L))
                .sum();
    }

    private double calculateResolutionRate(
            long resolvedIssues,
            long totalIssues
    ) {
        if (totalIssues == 0) {
            return 0.0;
        }

        return round((resolvedIssues * 100.0) / totalIssues);
    }

    private double round(double value) {
        return Math.round(value * 100.0) / 100.0;
    }
}