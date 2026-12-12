package com.aditya.civic_issue_reporter.controller;

import com.aditya.civic_issue_reporter.dto.CreateOfficerRequest;
import com.aditya.civic_issue_reporter.dto.UserResponse;
import com.aditya.civic_issue_reporter.entity.User;
import com.aditya.civic_issue_reporter.repository.UserRepository;
import com.aditya.civic_issue_reporter.services.UserService;
import com.aditya.civic_issue_reporter.exception.ResourceNotFoundException;
import io.swagger.v3.oas.annotations.tags.Tag;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@Tag(
        name = "User Management",
        description = "User management, officer creation and officer retrieval"
)
public class UserController {

    private final UserRepository userRepository;
    private final UserService userService;

    public UserController(
            UserRepository userRepository,
            UserService userService
    ) {
        this.userRepository = userRepository;
        this.userService = userService;
    }

    @GetMapping("/me")
    public UserResponse getCurrentUser(
            Authentication authentication
    ) {
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole().name()
        );
    }

    @PostMapping("/officers")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserResponse> createOfficer(
            @Valid @RequestBody CreateOfficerRequest request
    ) {
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(userService.createOfficer(request));
    }

    @GetMapping("/officers")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<UserResponse>> getAllOfficers() {

        return ResponseEntity.ok(userService.getAllOfficers());
    }
}