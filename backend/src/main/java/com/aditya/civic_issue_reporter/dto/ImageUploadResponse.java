package com.aditya.civic_issue_reporter.dto;

public record ImageUploadResponse(
        String filename,
        String imageUrl,
        String contentType,
        long size
) {
}