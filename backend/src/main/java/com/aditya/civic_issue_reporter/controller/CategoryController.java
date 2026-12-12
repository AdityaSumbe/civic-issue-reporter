
package com.aditya.civic_issue_reporter.controller;

import com.aditya.civic_issue_reporter.dto.CategoryRequest;
import com.aditya.civic_issue_reporter.dto.UserResponse;
import com.aditya.civic_issue_reporter.entity.Category;
import com.aditya.civic_issue_reporter.services.CategoryService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import io.swagger.v3.oas.annotations.tags.Tag;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
@Tag(
        name = "Category Management",
        description = "Issue category management and officer-category mapping"
)
public class CategoryController {

    private final CategoryService categoryService;

    public CategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    @GetMapping
    public ResponseEntity<List<Category>> getAllCategories() {
        return ResponseEntity.ok(
                categoryService.getAllCategories()
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<Category> getCategoryById(
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(
                categoryService.getCategoryById(id)
        );
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Category> createCategory(
            @Valid @RequestBody CategoryRequest request
    ) {
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(categoryService.createCategory(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Category> updateCategory(
            @PathVariable Long id,
            @Valid @RequestBody CategoryRequest request
    ) {
        return ResponseEntity.ok(
                categoryService.updateCategory(id, request)
        );
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteCategory(
            @PathVariable Long id
    ) {
        categoryService.deleteCategory(id);

        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/officers/{officerId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> mapOfficerToCategory(
            @PathVariable Long id,
            @PathVariable Long officerId
    ) {
        categoryService.mapOfficerToCategory(id, officerId);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .build();
    }

    @GetMapping("/{id}/officers")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<UserResponse>> getOfficersByCategory(
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(
                categoryService.getOfficersByCategory(id)
        );
    }

    @DeleteMapping("/{id}/officers/{officerId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> removeOfficerFromCategory(
            @PathVariable Long id,
            @PathVariable Long officerId
    ) {
        categoryService.removeOfficerFromCategory(id, officerId);

        return ResponseEntity.noContent().build();
    }
}
