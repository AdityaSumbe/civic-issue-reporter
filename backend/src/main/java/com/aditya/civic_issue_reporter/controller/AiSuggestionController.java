package com.aditya.civic_issue_reporter.controller;

import com.aditya.civic_issue_reporter.dto.AiIssueSuggestionRequest;
import com.aditya.civic_issue_reporter.dto.AiIssueSuggestionResponse;
import com.aditya.civic_issue_reporter.services.OllamaAiService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
@Tag(
        name = "AI Classification",
        description = "AI-powered issue category and priority prediction using Ollama with rule-based fallback"
)
public class AiSuggestionController {

    private final OllamaAiService ollamaAiService;

    public AiSuggestionController(
            OllamaAiService ollamaAiService) {

        this.ollamaAiService = ollamaAiService;
    }

    @PostMapping("/suggestions")
    @PreAuthorize("hasRole('CITIZEN')")
    @Operation(
            summary = "Generate AI issue classification",
            description = "CITIZEN only. Predicts category and priority using Ollama with rule-based fallback."
    )
    public AiIssueSuggestionResponse suggestIssue(
            @Valid @RequestBody AiIssueSuggestionRequest request) {

        return ollamaAiService.suggestIssue(
                request.getTitle(),
                request.getDescription()
        );
    }
}