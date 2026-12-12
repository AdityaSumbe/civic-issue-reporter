package com.aditya.civic_issue_reporter.dto;

import java.util.List;
import java.util.Map;

public record AdminDashboardResponse(

        long totalIssues,
        long activeIssues,
        long resolvedIssues,
        long verifiedIssues,
        long rejectedIssues,
        long overdueIssues,
        long escalatedIssues,

        long totalCitizens,
        long totalOfficers,
        long totalAdmins,
        long totalDepartments,

        long unreadNotifications,

        double resolutionRate,
        Double averageResolutionHours,

        Map<String, Long> statusDistribution,
        Map<String, Long> priorityDistribution,

        List<CategoryIssueCountResponse> categoryDistribution,
        List<DepartmentIssueCountResponse> departmentDistribution

) {
}