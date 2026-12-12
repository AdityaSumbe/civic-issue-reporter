package com.aditya.civic_issue_reporter.services;

import com.aditya.civic_issue_reporter.entity.Department;
import com.aditya.civic_issue_reporter.repository.DepartmentRepository;
import com.aditya.civic_issue_reporter.dto.IssueCreateRequest;
import com.aditya.civic_issue_reporter.entity.Category;
import com.aditya.civic_issue_reporter.entity.Issue;
import com.aditya.civic_issue_reporter.entity.IssuePriority;
import com.aditya.civic_issue_reporter.entity.IssueStatus;
import com.aditya.civic_issue_reporter.entity.User;
import com.aditya.civic_issue_reporter.repository.CategoryRepository;
import com.aditya.civic_issue_reporter.repository.IssueRepository;
import com.aditya.civic_issue_reporter.repository.UserRepository;
import org.springframework.stereotype.Service;
import com.aditya.civic_issue_reporter.dto.IssueResponse;
import com.aditya.civic_issue_reporter.entity.UserRole;
import com.aditya.civic_issue_reporter.entity.StatusHistory;
import com.aditya.civic_issue_reporter.repository.StatusHistoryRepository;
import com.aditya.civic_issue_reporter.exception.BadRequestException;
import com.aditya.civic_issue_reporter.exception.ResourceNotFoundException;
import com.aditya.civic_issue_reporter.exception.UnauthorizedException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.scheduling.annotation.Scheduled;
import com.aditya.civic_issue_reporter.repository.IssueSpecification;
import org.springframework.transaction.annotation.Transactional;
import com.aditya.civic_issue_reporter.dto.AiIssueSuggestionResponse;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
public class IssueService {

    private static final Logger logger =
            LoggerFactory.getLogger(IssueService.class);

    private final IssueRepository issueRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final StatusHistoryRepository statusHistoryRepository;
    private final NotificationService notificationService;
    private final OllamaAiService ollamaAiService;
    private final ImageStorageService imageStorageService;

    public IssueService(
            IssueRepository issueRepository,
            CategoryRepository categoryRepository,
            UserRepository userRepository,
            DepartmentRepository departmentRepository,
            StatusHistoryRepository statusHistoryRepository,
            NotificationService notificationService,
            OllamaAiService ollamaAiService,
            ImageStorageService imageStorageService) {

        this.issueRepository = issueRepository;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
        this.statusHistoryRepository = statusHistoryRepository;
        this.notificationService = notificationService;
        this.ollamaAiService = ollamaAiService;
        this.imageStorageService = imageStorageService;

    }


    @Transactional
    public Issue createIssue(IssueCreateRequest request, Long userId) {

        User citizen = userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found with id: " + userId
                        ));

        if (citizen.getRole() != UserRole.CITIZEN) {
            throw new BadRequestException(
                    "Only citizens can report issues"
            );
        }

        String validatedImageUrl =
                imageStorageService.validateOwnedImage(
                        request.getImageUrl(),
                        userId
                );

        // 1. Call AI once to determine category, priority, and explanation.
        AiIssueSuggestionResponse suggestion =
                ollamaAiService.suggestIssue(
                        request.getTitle(),
                        request.getDescription()
                );

        // 2. Use the AI-selected category.
        Category category = categoryRepository.findByName(suggestion.getCategory())
                .orElseThrow(() ->
                        new IllegalStateException(
                                "AI returned an unknown category: "
                                        + suggestion.getCategory()
                        ));

        // 3. Validate and obtain the AI-assigned priority.
        IssuePriority aiPriority =
                IssuePriority.valueOf(suggestion.getPriority());

        // 4. Create and populate the issue.
        Issue issue = new Issue();

        issue.setIssueNumber(generateIssueNumber());
        issue.setTitle(request.getTitle());
        issue.setDescription(request.getDescription());
        issue.setCategory(category);
        issue.setReportedBy(citizen);

        issue.setPriority(aiPriority);
        issue.setAiExplanation(suggestion.getExplanation());
        issue.setStatus(IssueStatus.OPEN);

        // 5. Calculate the SLA deadline based on AI-assigned priority.
        LocalDateTime now = LocalDateTime.now();

        long slaHours = switch (aiPriority) {
            case CRITICAL -> 4;
            case HIGH -> 24;
            case MEDIUM -> 72;
            case LOW -> 168;
        };

        issue.setDueAt(now.plusHours(slaHours));

        // 6. Preserve the citizen-provided location and image.
        issue.setLatitude(request.getLatitude());
        issue.setLongitude(request.getLongitude());
        issue.setAddress(request.getAddress());
        issue.setImageUrl(validatedImageUrl);

        // 7. Save the issue.
        User assignedOfficer = selectOfficerForCategory(category);

        if (assignedOfficer != null) {
            issue.setAssignedTo(assignedOfficer);
            issue.setStatus(IssueStatus.ASSIGNED);
        }

        Issue savedIssue = issueRepository.save(issue);

        if (assignedOfficer != null) {
            notificationService.createNotification(
                    assignedOfficer,
                    "A new issue " + savedIssue.getIssueNumber()
                            + " has been automatically assigned to you."
            );
        }

        return savedIssue;
    }


    public Issue getIssueById(Long id) {
        return issueRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Issue not found with id: " + id));
    }

    public Issue getIssueByIdForUser(Long issueId, Long userId) {

        Issue issue = issueRepository.findById(issueId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Issue not found with id: " + issueId));

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found with id: " + userId));

        if (user.getRole() == UserRole.ADMIN) {
            return issue;
        }

        if (user.getRole() == UserRole.CITIZEN) {
            if (!issue.getReportedBy().getId().equals(userId)) {
                throw new UnauthorizedException(
                        "You are not authorized to view this issue"
                );
            }

            return issue;
        }

        if (user.getRole() == UserRole.OFFICER) {
            if (issue.getAssignedTo() == null
                    || !issue.getAssignedTo().getId().equals(userId)) {
                throw new UnauthorizedException(
                        "You are not authorized to view this issue"
                );
            }

            return issue;
        }

        throw new UnauthorizedException(
                "You are not authorized to view this issue"
        );
    }

    public List<Issue> getAllIssues() {
        return issueRepository.findAll();
    }

    public List<IssueResponse> getIssuesByCitizen(Long userId) {
        return issueRepository.findByReportedById(userId)
                .stream()
                .map(this::toIssueResponse)
                .toList();
    }

    public Page<IssueResponse> getAllIssues(Pageable pageable) {
        return issueRepository.findAll(pageable)
                .map(this::toIssueResponse);
    }

    @Transactional(readOnly = true)
    public Page<IssueResponse> getFilteredIssues(
            String search,
            IssueStatus status,
            IssuePriority priority,
            Long categoryId,
            Long departmentId,
            Pageable pageable,
            Long userId) {

        Specification<Issue> specification =
                getIssueAccessSpecification(userId)
                        .and(IssueSpecification.hasSearch(search))
                        .and(IssueSpecification.hasStatus(status))
                        .and(IssueSpecification.hasPriority(priority))
                        .and(IssueSpecification.hasCategory(categoryId))
                        .and(IssueSpecification.hasDepartment(departmentId));

        return issueRepository
                .findAll(specification, pageable)
                .map(this::toIssueResponse);
    }

    @Transactional(readOnly = true)
    public Page<IssueResponse> searchIssues(
            String search,
            Pageable pageable,
            Long userId) {

        if (search == null || search.isBlank()) {
            throw new BadRequestException(
                    "Search keyword is required"
            );
        }

        return getFilteredIssues(
                search.trim(),
                null,
                null,
                null,
                null,
                pageable,
                userId
        );
    }

    public Page<IssueResponse> getIssuesByCitizen(
            Long userId,
            Pageable pageable
    ) {
        return issueRepository.findByReportedById(userId, pageable)
                .map(this::toIssueResponse);
    }

    @Transactional(readOnly = true)
    public Page<IssueResponse> getOverdueIssues(
            Pageable pageable,
            Long userId) {

        List<IssueStatus> activeStatuses = List.of(
                IssueStatus.OPEN,
                IssueStatus.ASSIGNED,
                IssueStatus.IN_PROGRESS,
                IssueStatus.REOPENED
        );

        LocalDateTime now = LocalDateTime.now();

        Specification<Issue> overdueSpecification =
                (root, query, criteriaBuilder) ->
                        criteriaBuilder.and(
                                criteriaBuilder.lessThan(
                                        root.<LocalDateTime>get("dueAt"),
                                        now
                                ),
                                root.get("status").in(activeStatuses)
                        );

        Specification<Issue> specification =
                getIssueAccessSpecification(userId)
                        .and(overdueSpecification);

        return issueRepository
                .findAll(specification, pageable)
                .map(this::toIssueResponse);
    }

    private String generateIssueNumber() {
        return "CIV-" + UUID.randomUUID()
                .toString()
                .substring(0, 8)
                .toUpperCase();
    }



    @Transactional
    public Issue assignDepartment(
            Long issueId,
            Long departmentId,
            Long changedByUserId
    ) {

        Issue issue = issueRepository.findById(issueId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Issue not found with id: " + issueId
                        ));

        User admin = userRepository.findById(changedByUserId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found with id: " + changedByUserId
                        ));

        // Validate administrator role
        if (admin.getRole() != UserRole.ADMIN) {
            throw new UnauthorizedException(
                    "Only an admin can assign departments"
            );
        }

        Department department = departmentRepository.findById(departmentId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Department not found with id: " + departmentId
                        ));

        // Validate department status
        if (!department.isActive()) {
            throw new BadRequestException("Department is inactive");
        }

        IssueStatus oldStatus = issue.getStatus();

        // Prevent assignment of closed issues
        if (oldStatus == IssueStatus.RESOLVED
                || oldStatus == IssueStatus.VERIFIED
                || oldStatus == IssueStatus.REJECTED) {

            throw new BadRequestException(
                    "Cannot assign department to a closed issue"
            );
        }

        Department previousDepartment = issue.getDepartment();

        boolean departmentChanged =
                previousDepartment == null
                        || !previousDepartment.getId()
                        .equals(department.getId());

        // Prevent unnecessary duplicate assignments
        if (!departmentChanged && oldStatus != IssueStatus.OPEN) {
            return issue;
        }

        // Assign department without removing the existing officer
        if (departmentChanged) {
            issue.setDepartment(department);
        }

        // Update status only when the issue is OPEN
        if (oldStatus == IssueStatus.OPEN) {
            issue.setStatus(IssueStatus.ASSIGNED);
        }

        Issue savedIssue = issueRepository.save(issue);

        // Generate accurate history remarks
        String remarks;

        if (!departmentChanged) {

            remarks = "Assignment status corrected for department: "
                    + department.getName();

        } else if (previousDepartment == null) {

            remarks = "Department assigned: "
                    + department.getName();

        } else {

            remarks = "Department reassigned from "
                    + previousDepartment.getName()
                    + " to "
                    + department.getName();
        }

        // Create status history
        StatusHistory history = new StatusHistory();

        history.setIssue(savedIssue);
        history.setOldStatus(oldStatus);
        history.setNewStatus(savedIssue.getStatus());
        history.setChangedBy(admin);
        history.setRemarks(remarks);

        statusHistoryRepository.save(history);

        // Notify citizen about department assignment
        String message;

        if (!departmentChanged) {

            message = "Your issue "
                    + savedIssue.getIssueNumber()
                    + " is now marked as assigned.";

        } else if (previousDepartment == null) {

            message = "Your issue "
                    + savedIssue.getIssueNumber()
                    + " has been assigned to "
                    + department.getName() + ".";

        } else {

            message = "Your issue "
                    + savedIssue.getIssueNumber()
                    + " has been reassigned to "
                    + department.getName() + ".";
        }

        notificationService.createNotification(
                savedIssue.getReportedBy(),
                message
        );

        return savedIssue;
    }

    @Transactional
    public Issue assignOfficer(
            Long issueId,
            Long officerId,
            Long changedByUserId
    ) {

        Issue issue = issueRepository.findById(issueId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Issue not found with id: " + issueId
                        ));

        User admin = userRepository.findById(changedByUserId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found with id: " + changedByUserId
                        ));

        // Validate administrator
        if (admin.getRole() != UserRole.ADMIN) {
            throw new UnauthorizedException(
                    "Only an admin can assign officers"
            );
        }

        User officer = userRepository.findById(officerId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found with id: " + officerId
                        ));

        // Validate officer role
        if (officer.getRole() != UserRole.OFFICER) {
            throw new BadRequestException(
                    "Selected user is not an officer"
            );
        }

        IssueStatus oldStatus = issue.getStatus();

        // Prevent assignment of closed issues
        if (oldStatus == IssueStatus.RESOLVED
                || oldStatus == IssueStatus.VERIFIED
                || oldStatus == IssueStatus.REJECTED) {

            throw new BadRequestException(
                    "Cannot assign an officer to a closed issue"
            );
        }

        // Validate officer-category mapping
        if (issue.getCategory() == null) {
            throw new BadRequestException(
                    "Issue does not have an assigned category"
            );
        }

        boolean eligibleOfficer = issue.getCategory()
                .getOfficers()
                .stream()
                .anyMatch(user -> user.getId().equals(officerId));

        if (!eligibleOfficer) {
            throw new BadRequestException(
                    "Selected officer is not mapped to this issue category"
            );
        }

        User previousOfficer = issue.getAssignedTo();

        // Prevent duplicate assignment
        if (previousOfficer != null
                && previousOfficer.getId().equals(officerId)
                && oldStatus != IssueStatus.OPEN) {

            return issue;
        }

        // Assign officer
        issue.setAssignedTo(officer);

        if (oldStatus == IssueStatus.OPEN) {
            issue.setStatus(IssueStatus.ASSIGNED);
        }

        Issue savedIssue = issueRepository.save(issue);

        // Record assignment history
        StatusHistory history = new StatusHistory();

        history.setIssue(savedIssue);
        history.setOldStatus(oldStatus);
        history.setNewStatus(savedIssue.getStatus());
        history.setChangedBy(admin);

        if (previousOfficer == null) {

            history.setRemarks(
                    "Officer assigned: " + officer.getName()
            );

        } else if (previousOfficer.getId().equals(officerId)) {

            history.setRemarks(
                    "Assignment status corrected for officer: "
                            + officer.getName()
            );

        } else {

            history.setRemarks(
                    "Officer reassigned from "
                            + previousOfficer.getName()
                            + " to "
                            + officer.getName()
            );
        }

        statusHistoryRepository.save(history);

        // Notify the newly assigned officer
        if (previousOfficer == null
                || !previousOfficer.getId().equals(officerId)) {

            notificationService.createNotification(
                    officer,
                    "You have been assigned civic issue #" + issueId
            );
        }

        return savedIssue;
    }

    @Transactional
    public Issue updateIssueStatus(
            Long issueId,
            IssueStatus newStatus,
            String remarks,
            Long userId
    ) {

        Issue issue = issueRepository.findById(issueId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Issue not found with id: " + issueId
                        ));

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found with id: " + userId
                        ));

        // Allow only administrators and officers
        if (user.getRole() != UserRole.ADMIN
                && user.getRole() != UserRole.OFFICER) {

            throw new UnauthorizedException(
                    "Only administrators and officers can update issue status"
            );
        }

        // Verify that the officer is assigned to this issue
        if (user.getRole() == UserRole.OFFICER) {

            if (issue.getAssignedTo() == null
                    || !issue.getAssignedTo().getId().equals(userId)) {

                throw new UnauthorizedException(
                        "You are not assigned to this issue"
                );
            }
        }

        IssueStatus oldStatus = issue.getStatus();

        // Validate requested status
        if (newStatus == null) {
            throw new BadRequestException(
                    "Issue status is required"
            );
        }

        // Citizen verification and reopening use dedicated methods
        if (newStatus == IssueStatus.VERIFIED
                || newStatus == IssueStatus.REOPENED) {

            throw new BadRequestException(
                    "Use the dedicated verification or reopening endpoint"
            );
        }

        // Validate status transition
        if (!isValidStatusTransition(oldStatus, newStatus)) {

            throw new BadRequestException(
                    "Invalid status transition: "
                            + oldStatus + " -> " + newStatus
            );
        }

        issue.setStatus(newStatus);

        if (newStatus == IssueStatus.RESOLVED) {
            issue.setResolvedAt(LocalDateTime.now());
        }

        Issue savedIssue = issueRepository.save(issue);

        // Create status history record
        StatusHistory history = new StatusHistory();

        history.setIssue(savedIssue);
        history.setOldStatus(oldStatus);
        history.setNewStatus(newStatus);
        history.setChangedBy(user);
        history.setRemarks(remarks);

        statusHistoryRepository.save(history);

        // Generate citizen notification
        String message = switch (newStatus) {

            case RESOLVED ->
                    "Your issue " + savedIssue.getIssueNumber()
                            + " has been resolved. Please verify the resolution.";

            case REJECTED ->
                    "Your issue " + savedIssue.getIssueNumber()
                            + " has been rejected. Please check the issue details.";

            case IN_PROGRESS ->
                    "Work has started on your issue "
                            + savedIssue.getIssueNumber() + ".";

            default ->
                    "The status of your issue "
                            + savedIssue.getIssueNumber()
                            + " has changed from "
                            + oldStatus + " to " + newStatus + ".";
        };

        notificationService.createNotification(
                savedIssue.getReportedBy(),
                message
        );

        return savedIssue;
    }

    @Transactional
    public Issue verifyIssue(Long issueId, Long citizenId) {

        Issue issue = issueRepository.findById(issueId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Issue not found with id: " + issueId
                        ));

        User citizen = userRepository.findById(citizenId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found with id: " + citizenId
                        ));

        // Validate citizen role
        if (citizen.getRole() != UserRole.CITIZEN) {
            throw new UnauthorizedException(
                    "Only citizens can verify issues"
            );
        }

        // Validate issue ownership
        if (!issue.getReportedBy().getId().equals(citizenId)) {
            throw new UnauthorizedException(
                    "You can only verify your own reported issues"
            );
        }

        // Only resolved issues can be verified
        if (issue.getStatus() != IssueStatus.RESOLVED) {
            throw new BadRequestException(
                    "Only resolved issues can be verified"
            );
        }

        issue.setStatus(IssueStatus.VERIFIED);

        Issue savedIssue = issueRepository.save(issue);

        // Create status history
        StatusHistory history = new StatusHistory();

        history.setIssue(savedIssue);
        history.setOldStatus(IssueStatus.RESOLVED);
        history.setNewStatus(IssueStatus.VERIFIED);
        history.setChangedBy(citizen);
        history.setRemarks("Issue verified by citizen");

        statusHistoryRepository.save(history);

        // Notify assigned officer or administrators
        notifyAssignedOfficerOrAdmin(
                savedIssue,
                "The resolution of issue "
                        + savedIssue.getIssueNumber()
                        + " has been verified by the citizen."
        );

        return savedIssue;
    }

    @Transactional
    public Issue reopenIssue(
            Long issueId,
            Long citizenId,
            String remarks
    ) {

        Issue issue = issueRepository.findById(issueId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Issue not found with id: " + issueId
                        ));

        User citizen = userRepository.findById(citizenId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found with id: " + citizenId
                        ));

        // Validate citizen role
        if (citizen.getRole() != UserRole.CITIZEN) {
            throw new UnauthorizedException(
                    "Only citizens can reopen issues"
            );
        }

        // Validate issue ownership
        if (!issue.getReportedBy().getId().equals(citizenId)) {
            throw new UnauthorizedException(
                    "You can only reopen your own reported issues"
            );
        }

        // Validate current issue status
        if (issue.getStatus() != IssueStatus.RESOLVED
                && issue.getStatus() != IssueStatus.VERIFIED) {

            throw new BadRequestException(
                    "Only resolved or verified issues can be reopened"
            );
        }

        IssueStatus oldStatus = issue.getStatus();

        // Reopen issue
        issue.setStatus(IssueStatus.REOPENED);
        issue.setResolvedAt(null);

        Issue savedIssue = issueRepository.save(issue);

        // Create status history
        StatusHistory history = new StatusHistory();

        history.setIssue(savedIssue);
        history.setOldStatus(oldStatus);
        history.setNewStatus(IssueStatus.REOPENED);
        history.setChangedBy(citizen);
        history.setRemarks(remarks);

        statusHistoryRepository.save(history);

        // Notify assigned officer or administrators
        notifyAssignedOfficerOrAdmin(
                savedIssue,
                "Issue " + savedIssue.getIssueNumber()
                        + " has been reopened by the citizen."
                        + " Further action is required."
        );

        return savedIssue;
    }



    private boolean isValidStatusTransition(
            IssueStatus oldStatus,
            IssueStatus newStatus
    ) {

        return switch (oldStatus) {

            case OPEN ->
                    newStatus == IssueStatus.ASSIGNED
                            || newStatus == IssueStatus.REJECTED;

            case ASSIGNED ->
                    newStatus == IssueStatus.IN_PROGRESS
                            || newStatus == IssueStatus.REJECTED;

            case IN_PROGRESS ->
                    newStatus == IssueStatus.RESOLVED;

            case RESOLVED ->
                    newStatus == IssueStatus.VERIFIED
                            || newStatus == IssueStatus.REOPENED;

            case REOPENED ->
                    newStatus == IssueStatus.IN_PROGRESS;

            case VERIFIED, REJECTED ->
                    false;
        };
    }

    public IssueResponse toIssueResponse(Issue issue) {
        IssueResponse response = new IssueResponse();

        response.setId(issue.getId());
        response.setIssueNumber(issue.getIssueNumber());
        response.setTitle(issue.getTitle());
        response.setDescription(issue.getDescription());

        response.setCategoryId(issue.getCategory().getId());
        response.setCategoryName(issue.getCategory().getName());

        if (issue.getDepartment() != null) {
            response.setDepartmentId(issue.getDepartment().getId());
            response.setDepartmentName(issue.getDepartment().getName());
        }

        if (issue.getAssignedTo() != null) {
            response.setAssignedToId(issue.getAssignedTo().getId());
            response.setAssignedToName(issue.getAssignedTo().getName());
        }

        response.setStatus(issue.getStatus());
        response.setPriority(issue.getPriority());
        response.setAiExplanation(issue.getAiExplanation());

        response.setLatitude(issue.getLatitude());
        response.setLongitude(issue.getLongitude());
        response.setAddress(issue.getAddress());
        response.setImageUrl(issue.getImageUrl());

        response.setReportedById(issue.getReportedBy().getId());
        response.setReportedByName(issue.getReportedBy().getName());

        response.setCreatedAt(issue.getCreatedAt());
        response.setUpdatedAt(issue.getUpdatedAt());

        response.setDueAt(issue.getDueAt());

        boolean isClosed = issue.getStatus() == IssueStatus.RESOLVED
                || issue.getStatus() == IssueStatus.VERIFIED
                || issue.getStatus() == IssueStatus.REJECTED;

        response.setOverdue(
                !isClosed
                        && issue.getDueAt() != null
                        && LocalDateTime.now().isAfter(issue.getDueAt())
        );
        response.setResolvedAt(issue.getResolvedAt());

        response.setEscalated(issue.isEscalated());

        return response;
    }

    @Scheduled(fixedRate = 60000)
    @Transactional
    public void automaticallyEscalateOverdueIssues() {

        logger.info("SLA Scheduler started.");

        List<Issue> overdueIssues =
                issueRepository.findIssuesForEscalation();

        logger.info(
                "Eligible overdue issues found: {}",
                overdueIssues.size()
        );

        for (Issue issue : overdueIssues) {

            logger.info(
                    "Escalating issue: {}",
                    issue.getIssueNumber()
            );

            issue.setEscalated(true);

            notifyAssignedOfficerOrAdmin(
                    issue,
                    "Issue " + issue.getIssueNumber()
                            + " has been automatically escalated "
                            + "because its SLA deadline has been exceeded."
            );
        }

        logger.info("SLA Scheduler completed.");
    }

    private void notifyAssignedOfficerOrAdmin(
            Issue issue,
            String message
    ) {

        if (issue.getAssignedTo() != null) {

            // Notify the assigned officer
            notificationService.createNotification(
                    issue.getAssignedTo(),
                    message
            );

        } else {

            // No officer assigned: notify all Admin users
            List<User> admins =
                    userRepository.findByRole(UserRole.ADMIN);

            if (admins.isEmpty()) {
                logger.warn(
                        "No admin users found to notify for issue ID: {}",
                        issue.getId()
                );
                return;
            }

            for (User admin : admins) {
                notificationService.createNotification(
                        admin,
                        message
                );
            }
        }
    }

    private User selectOfficerForCategory(Category category) {

        List<User> eligibleOfficers =
                new ArrayList<>(category.getOfficers());

        if (eligibleOfficers.isEmpty()) {
            return null;
        }

        List<IssueStatus> excludedStatuses = List.of(
                IssueStatus.RESOLVED,
                IssueStatus.VERIFIED,
                IssueStatus.REJECTED
        );

        return eligibleOfficers.stream()
                .min(Comparator
                        .comparingLong((User officer) ->
                                issueRepository
                                        .countByAssignedToIdAndStatusNotIn(
                                                officer.getId(),
                                                excludedStatuses
                                        )
                        )
                        .thenComparing(User::getId))
                .orElse(null);
    }

    private Specification<Issue> getIssueAccessSpecification(
            Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found"
                        )
                );

        return switch (user.getRole()) {

            case ADMIN ->
                    (root, query, criteriaBuilder) ->
                            criteriaBuilder.conjunction();

            case OFFICER ->
                    (root, query, criteriaBuilder) ->
                            criteriaBuilder.equal(
                                    root.get("assignedTo").get("id"),
                                    userId
                            );

            default ->
                    throw new UnauthorizedException(
                            "You are not authorized to access this issue listing"
                    );
        };
    }
}