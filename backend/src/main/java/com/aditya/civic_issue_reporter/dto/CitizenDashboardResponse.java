package com.aditya.civic_issue_reporter.dto;

import java.util.Map;

public record CitizenDashboardResponse(

        long totalReportedIssues,
        long activeIssues,
        long openIssues,
        long assignedIssues,
        long inProgressIssues,
        long resolvedIssues,
        long verifiedIssues,
        long reopenedIssues,
        long rejectedIssues,

        long unreadNotifications,

        Map<String, Long> statusDistribution

) {
}