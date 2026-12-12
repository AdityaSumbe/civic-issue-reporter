package com.aditya.civic_issue_reporter.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class AiIssueSuggestionRequest {

    @NotBlank(message = "Issue title is required")
    @Size(
            max = 200,
            message = "Issue title must not exceed 200 characters"
    )
    private String title;

    @NotBlank(message = "Issue description is required")
    @Size(
            max = 5000,
            message = "Issue description must not exceed 5000 characters"
    )
    private String description;

    public AiIssueSuggestionRequest() {
    }

    public AiIssueSuggestionRequest(
            String title,
            String description) {

        this.title = title;
        this.description = description;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }
}