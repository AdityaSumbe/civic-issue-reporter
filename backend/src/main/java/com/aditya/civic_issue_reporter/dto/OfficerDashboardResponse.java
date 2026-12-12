package com.aditya.civic_issue_reporter.dto;

import java.util.Map;

public record OfficerDashboardResponse(

        long totalAssignedIssues,
        long activeIssues,
        long pendingIssues,
        long inProgressIssues,
        long resolvedIssues,
        long verifiedIssues,
        long rejectedIssues,
        long overdueIssues,

        long unreadNotifications,

        double resolutionRate,

        Map<String, Long> statusDistribution

) {
}