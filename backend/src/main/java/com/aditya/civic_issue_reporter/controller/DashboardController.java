package com.aditya.civic_issue_reporter.controller;

import com.aditya.civic_issue_reporter.dto.AdminDashboardResponse;
import com.aditya.civic_issue_reporter.dto.OfficerDashboardResponse;
import com.aditya.civic_issue_reporter.dto.CitizenDashboardResponse;
import com.aditya.civic_issue_reporter.entity.User;
import com.aditya.civic_issue_reporter.exception.ResourceNotFoundException;
import com.aditya.civic_issue_reporter.repository.UserRepository;
import com.aditya.civic_issue_reporter.services.DashboardService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
@Tag(
        name = "Dashboard and Analytics",
        description = "Role-based dashboards, issue statistics, SLA monitoring and resolution analytics"
)
public class DashboardController {

    private final DashboardService dashboardService;
    private final UserRepository userRepository;

    public DashboardController(
            DashboardService dashboardService,
            UserRepository userRepository
    ) {
        this.dashboardService = dashboardService;
        this.userRepository = userRepository;
    }

    // ================= ADMIN DASHBOARD =================

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(
            summary = "Retrieve administrator dashboard",
            description = "ADMIN only. Provides system-wide statistics and resolution analytics."
    )
    public ResponseEntity<AdminDashboardResponse> getAdminDashboard(
            Authentication authentication
    ) {
        Long adminId = getAuthenticatedUserId(authentication);

        return ResponseEntity.ok(
                dashboardService.getAdminDashboard(adminId)
        );
    }

    // ================= OFFICER DASHBOARD =================

    @GetMapping("/officer")
    @PreAuthorize("hasRole('OFFICER')")
    @Operation(
            summary = "Retrieve officer dashboard",
            description = "OFFICER only. Provides assigned issue statistics and SLA information."
    )
    public ResponseEntity<OfficerDashboardResponse> getOfficerDashboard(
            Authentication authentication
    ) {
        Long officerId = getAuthenticatedUserId(authentication);

        return ResponseEntity.ok(
                dashboardService.getOfficerDashboard(officerId)
        );
    }

    // ================= CITIZEN DASHBOARD =================

    @GetMapping("/citizen")
    @PreAuthorize("hasRole('CITIZEN')")
    @Operation(
            summary = "Retrieve citizen dashboard",
            description = "CITIZEN only. Provides personal issue statistics and notification count."
    )
    public ResponseEntity<CitizenDashboardResponse> getCitizenDashboard(
            Authentication authentication
    ) {
        Long citizenId = getAuthenticatedUserId(authentication);

        return ResponseEntity.ok(
                dashboardService.getCitizenDashboard(citizenId)
        );
    }

    // ================= HELPER METHOD =================

    private Long getAuthenticatedUserId(
            Authentication authentication
    ) {
        User user = userRepository
                .findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found")
                );

        return user.getId();
    }
}