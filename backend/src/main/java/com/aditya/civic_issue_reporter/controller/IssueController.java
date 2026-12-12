package com.aditya.civic_issue_reporter.controller;

import com.aditya.civic_issue_reporter.dto.StatusHistoryResponse;
import com.aditya.civic_issue_reporter.dto.DepartmentAssignmentRequest;
import com.aditya.civic_issue_reporter.dto.IssueCreateRequest;
import com.aditya.civic_issue_reporter.dto.IssueResponse;
import com.aditya.civic_issue_reporter.dto.IssueStatusUpdateRequest;
import com.aditya.civic_issue_reporter.dto.OfficerAssignmentRequest;
import com.aditya.civic_issue_reporter.entity.Issue;
import com.aditya.civic_issue_reporter.entity.IssueStatus;
import com.aditya.civic_issue_reporter.entity.User;
import com.aditya.civic_issue_reporter.repository.UserRepository;
import com.aditya.civic_issue_reporter.services.IssueService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import com.aditya.civic_issue_reporter.entity.StatusHistory;
import com.aditya.civic_issue_reporter.services.StatusHistoryService;
import com.aditya.civic_issue_reporter.exception.ResourceNotFoundException;
import com.aditya.civic_issue_reporter.exception.BadRequestException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import com.aditya.civic_issue_reporter.entity.IssuePriority;
import org.springframework.web.bind.annotation.RequestParam;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import java.util.List;

@RestController
@RequestMapping("/api/issues")
@Tag(
        name = "Issue Management",
        description = "Civic issue reporting, assignment, status updates, verification, reopening, searching and tracking"
)
public class IssueController {

    private final IssueService issueService;
    private final UserRepository userRepository;
    private final StatusHistoryService statusHistoryService;

    public IssueController(
            IssueService issueService,
            UserRepository userRepository,
            StatusHistoryService statusHistoryService
    ) {
        this.issueService = issueService;
        this.userRepository = userRepository;
        this.statusHistoryService = statusHistoryService;
    }

    @PostMapping
    @PreAuthorize("hasRole('CITIZEN')")
    @Operation(
            summary = "Report a civic issue",
            description = "CITIZEN only. Supports AI classification and automatic officer assignment."
    )
    public ResponseEntity<IssueResponse> createIssue(
            @Valid @RequestBody IssueCreateRequest request,
            Authentication authentication
    ) {
        User citizen = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Authenticated user not found"));

        Issue issue = issueService.createIssue(
                request,
                citizen.getId()
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(issueService.toIssueResponse(issue));
    }

    @GetMapping("/my")
    @Operation(
            summary = "Retrieve own reported issues",
            description = "Returns paginated issues reported by the authenticated user."
    )
    public ResponseEntity<Page<IssueResponse>> getMyIssues(
            Authentication authentication,
            @PageableDefault(size = 10, sort = "createdAt") Pageable pageable
    ) {
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Authenticated user not found"));

        return ResponseEntity.ok(
                issueService.getIssuesByCitizen(user.getId(), pageable)
        );
    }

    @PatchMapping("/{id}/department")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(
            summary = "Assign department to issue",
            description = "ADMIN only."
    )
    public ResponseEntity<IssueResponse> assignDepartment(
            @PathVariable Long id,
            @Valid
            @RequestBody DepartmentAssignmentRequest request,
            Authentication authentication
    ) {
        User admin = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Authenticated user not found"));

        Issue issue = issueService.assignDepartment(
                id,
                request.getDepartmentId(),
                admin.getId()
        );

        return ResponseEntity.ok(
                issueService.toIssueResponse(issue)
        );
    }

    @PatchMapping("/{id}/assign")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(
            summary = "Assign officer to issue",
            description = "ADMIN only. Officer must be mapped to the issue category."
    )
    public ResponseEntity<IssueResponse> assignOfficer(
            @PathVariable Long id,
            @Valid @RequestBody OfficerAssignmentRequest request,
            Authentication authentication
    ) {

        User admin = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Authenticated user not found"));

        Issue issue = issueService.assignOfficer(
                id,
                request.getOfficerId(),
                admin.getId()
        );

        return ResponseEntity.ok(
                issueService.toIssueResponse(issue)
        );
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('OFFICER', 'ADMIN')")
    @Operation(
            summary = "Update issue status",
            description = "Assigned OFFICER or ADMIN."
    )
    public ResponseEntity<IssueResponse> updateIssueStatus(
            @PathVariable Long id,
            @Valid
            @RequestBody IssueStatusUpdateRequest request,
            Authentication authentication
    ) {
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Authenticated user not found"));

        IssueStatus newStatus;

        try {
            newStatus = IssueStatus.valueOf(
                    request.getStatus().toUpperCase()
            );
        } catch (IllegalArgumentException e) {
            throw new BadRequestException(
                    "Invalid status: " + request.getStatus()
            );
        }

        Issue issue = issueService.updateIssueStatus(
                id,
                newStatus,
                request.getRemarks(),
                user.getId()
        );

        return ResponseEntity.ok(
                issueService.toIssueResponse(issue)
        );
    }

    @PatchMapping("/{id}/verify")
    @PreAuthorize("hasRole('CITIZEN')")
    @Operation(
            summary = "Verify issue resolution",
            description = "CITIZEN issue owner only."
    )
    public ResponseEntity<IssueResponse> verifyIssue(
            @PathVariable Long id,
            Authentication authentication
    ) {
        User citizen = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Authenticated user not found"));

        Issue issue = issueService.verifyIssue(
                id,
                citizen.getId()
        );

        return ResponseEntity.ok(
                issueService.toIssueResponse(issue)
        );
    }

    @PatchMapping("/{id}/reopen")
    @PreAuthorize("hasRole('CITIZEN')")
    @Operation(
            summary = "Reopen a civic issue",
            description = "CITIZEN issue owner only. Reopens a resolved or verified issue."
    )
    public ResponseEntity<IssueResponse> reopenIssue(
            @PathVariable Long id,
            @RequestBody IssueStatusUpdateRequest request,
            Authentication authentication
    ) {
        User citizen = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Authenticated user not found"));

        Issue issue = issueService.reopenIssue(
                id,
                citizen.getId(),
                request.getRemarks()
        );

        return ResponseEntity.ok(
                issueService.toIssueResponse(issue)
        );
    }

    @GetMapping("/{id}")
    @Operation(
            summary = "Retrieve issue details",
            description = "Issue owner, assigned officer or administrator."
    )
    public ResponseEntity<IssueResponse> getIssueById(
            @PathVariable Long id,
            Authentication authentication
    ) {
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Authenticated user not found"));

        Issue issue = issueService.getIssueByIdForUser(
                id,
                user.getId()
        );

        return ResponseEntity.ok(
                issueService.toIssueResponse(issue)
        );
    }

    @GetMapping("/{id}/history")
    @PreAuthorize("hasAnyRole('CITIZEN', 'OFFICER', 'ADMIN')")
    @Operation(
            summary = "Retrieve issue status history",
            description = "Issue owner, assigned officer or administrator."
    )
    public ResponseEntity<List<StatusHistoryResponse>> getIssueHistory(
            @PathVariable Long id,
            Authentication authentication) {

        User user = getAuthenticatedUser(authentication);

        // Validate issue ownership and access permission

        issueService.getIssueByIdForUser(
                id,
                user.getId()
        );

        List<StatusHistoryResponse> history =
                statusHistoryService.getIssueHistory(id)
                        .stream()
                        .map(this::toStatusHistoryResponse)
                        .toList();

        return ResponseEntity.ok(history);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('OFFICER', 'ADMIN')")
    @Operation(
            summary = "Retrieve and filter civic issues",
            description = "ADMIN: all issues. OFFICER: assigned issues only."
    )
    public ResponseEntity<Page<IssueResponse>> getAllIssues(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) IssueStatus status,
            @RequestParam(required = false) IssuePriority priority,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Long departmentId,
            @PageableDefault(size = 10, sort = "createdAt")
            Pageable pageable,
            Authentication authentication) {

        User user = getAuthenticatedUser(authentication);

        return ResponseEntity.ok(
                issueService.getFilteredIssues(
                        search,
                        status,
                        priority,
                        categoryId,
                        departmentId,
                        pageable,
                        user.getId()
                )
        );
    }

    @GetMapping("/search")
    @PreAuthorize("hasAnyRole('OFFICER', 'ADMIN')")
    @Operation(
            summary = "Search civic issues",
            description = "Search issues subject to role-based access restrictions."
    )
    public ResponseEntity<Page<IssueResponse>> searchIssues(
            @RequestParam String search,
            @PageableDefault(size = 10, sort = "createdAt")
            Pageable pageable,
            Authentication authentication) {

        if (search.isBlank()) {
            throw new BadRequestException(
                    "Search keyword is required"
            );
        }

        User user = getAuthenticatedUser(authentication);

        return ResponseEntity.ok(
                issueService.searchIssues(
                        search,
                        pageable,
                        user.getId()
                )
        );
    }

    @GetMapping("/overdue")
    @PreAuthorize("hasAnyRole('OFFICER', 'ADMIN')")
    @Operation(
            summary = "Retrieve overdue issues",
            description = "Active overdue issues subject to role-based access restrictions."
    )
    public ResponseEntity<Page<IssueResponse>> getOverdueIssues(
            @PageableDefault(size = 10, sort = "dueAt")
            Pageable pageable,
            Authentication authentication) {

        User user = getAuthenticatedUser(authentication);

        return ResponseEntity.ok(
                issueService.getOverdueIssues(
                        pageable,
                        user.getId()
                )
        );
    }

    private StatusHistoryResponse toStatusHistoryResponse(StatusHistory history) {

        StatusHistoryResponse response = new StatusHistoryResponse();

        response.setId(history.getId());
        response.setOldStatus(
                history.getOldStatus() != null
                        ? history.getOldStatus().name()
                        : null
        );
        response.setNewStatus(history.getNewStatus().name());
        response.setChangedBy(history.getChangedBy().getId());
        response.setChangedByName(history.getChangedBy().getName());
        response.setRemarks(history.getRemarks());
        response.setChangedAt(history.getChangedAt());

        return response;
    }
    private User getAuthenticatedUser(
            Authentication authentication) {

        return userRepository
                .findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Authenticated user not found"
                        )
                );
    }

}
