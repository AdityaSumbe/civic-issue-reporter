package com.aditya.civic_issue_reporter.controller;

import com.aditya.civic_issue_reporter.dto.ImageUploadResponse;
import com.aditya.civic_issue_reporter.entity.User;
import com.aditya.civic_issue_reporter.entity.UserRole;
import com.aditya.civic_issue_reporter.exception.ResourceNotFoundException;
import com.aditya.civic_issue_reporter.repository.IssueRepository;
import com.aditya.civic_issue_reporter.repository.UserRepository;
import com.aditya.civic_issue_reporter.services.ImageStorageService;

import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/images")
public class ImageController {

    private final ImageStorageService imageStorageService;
    private final UserRepository userRepository;
    private final IssueRepository issueRepository;

    public ImageController(
            ImageStorageService imageStorageService,
            UserRepository userRepository,
            IssueRepository issueRepository) {

        this.imageStorageService = imageStorageService;
        this.userRepository = userRepository;
        this.issueRepository = issueRepository;
    }

    // ================= UPLOAD IMAGE =================

    @PostMapping(
            value = "/upload",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    @PreAuthorize("hasRole('CITIZEN')")
    public ResponseEntity<ImageUploadResponse> uploadImage(
            @RequestParam("file") MultipartFile file,
            Authentication authentication) {

        User user = getAuthenticatedUser(authentication);

        ImageUploadResponse response =
                imageStorageService.storeImage(
                        file,
                        user.getId()
                );

        return ResponseEntity.status(201).body(response);
    }

    // ================= RETRIEVE IMAGE =================

    @GetMapping("/{filename}")
    @PreAuthorize("hasAnyRole('CITIZEN', 'OFFICER', 'ADMIN')")
    public ResponseEntity<Resource> getImage(
            @PathVariable String filename,
            Authentication authentication) {

        User user = getAuthenticatedUser(authentication);

        String imageUrl = "/api/images/" + filename;

        boolean authorized = switch (user.getRole()) {

            case ADMIN ->
                    issueRepository.existsByImageUrl(imageUrl);

            case OFFICER ->
                    issueRepository
                            .existsByImageUrlAndAssignedToId(
                                    imageUrl,
                                    user.getId()
                            );

            case CITIZEN ->
                    filename.startsWith(user.getId() + "_")
                            || issueRepository
                            .existsByImageUrlAndReportedById(
                                    imageUrl,
                                    user.getId()
                            );
        };

        if (!authorized) {
            throw new ResourceNotFoundException(
                    "Image not found"
            );
        }

        Resource resource =
                imageStorageService.loadImage(filename);

        MediaType contentType = filename.endsWith(".png")
                ? MediaType.IMAGE_PNG
                : MediaType.IMAGE_JPEG;

        return ResponseEntity.ok()
                .contentType(contentType)
                .header("X-Content-Type-Options", "nosniff")
                .header("Cache-Control", "private, no-store")
                .body(resource);
    }

    // ================= AUTHENTICATED USER =================

    private User getAuthenticatedUser(
            Authentication authentication) {

        return userRepository
                .findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found"
                        )
                );
    }
}