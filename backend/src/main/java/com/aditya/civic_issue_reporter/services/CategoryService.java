package com.aditya.civic_issue_reporter.services;

import com.aditya.civic_issue_reporter.entity.Category;
import com.aditya.civic_issue_reporter.repository.CategoryRepository;
import org.springframework.stereotype.Service;
import com.aditya.civic_issue_reporter.exception.BadRequestException;
import com.aditya.civic_issue_reporter.exception.ResourceNotFoundException;
import com.aditya.civic_issue_reporter.entity.User;
import com.aditya.civic_issue_reporter.entity.UserRole;
import com.aditya.civic_issue_reporter.repository.UserRepository;
import org.springframework.transaction.annotation.Transactional;
import com.aditya.civic_issue_reporter.dto.UserResponse;
import com.aditya.civic_issue_reporter.entity.IssueStatus;
import com.aditya.civic_issue_reporter.repository.IssueRepository;
import com.aditya.civic_issue_reporter.dto.CategoryRequest;

import java.util.List;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final IssueRepository issueRepository;

    public CategoryService(
            CategoryRepository categoryRepository,
            UserRepository userRepository,
            IssueRepository issueRepository
    ) {
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
        this.issueRepository = issueRepository;
    }

    @Transactional(readOnly = true)
    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Category getCategoryById(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Category not found with id: " + id
                ));
    }

    @Transactional
    public Category createCategory(CategoryRequest request) {

        String name = request.getName().trim();

        if (categoryRepository.existsByNameIgnoreCase(name)) {
            throw new BadRequestException(
                    "Category already exists"
            );
        }

        Category category = new Category();

        category.setName(name);
        category.setDescription(request.getDescription());

        return categoryRepository.save(category);
    }

    @Transactional
    public Category updateCategory(
            Long id,
            CategoryRequest request
    ) {
        Category category = getCategoryById(id);

        String name = request.getName().trim();

        if (categoryRepository
                .existsByNameIgnoreCaseAndIdNot(name, id)) {
            throw new BadRequestException(
                    "Category name already exists"
            );
        }

        category.setName(name);
        category.setDescription(request.getDescription());

        return categoryRepository.save(category);
    }

    @Transactional
    public void deleteCategory(Long id) {

        Category category = getCategoryById(id);

        if (issueRepository.existsByCategoryId(id)) {
            throw new BadRequestException(
                    "Cannot delete category associated with existing issues"
            );
        }

        if (!category.getOfficers().isEmpty()) {
            throw new BadRequestException(
                    "Cannot delete category with mapped officers"
            );
        }

        categoryRepository.delete(category);
    }

    @Transactional
    public void mapOfficerToCategory(Long categoryId, Long officerId) {

        Category category = getCategoryById(categoryId);

        User officer = userRepository.findById(officerId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "User not found with id: " + officerId));

        if (officer.getRole() != UserRole.OFFICER) {
            throw new BadRequestException(
                    "Selected user is not an officer");
        }

        boolean alreadyMapped = category.getOfficers()
                .stream()
                .anyMatch(user -> user.getId().equals(officerId));

        if (alreadyMapped) {
            throw new BadRequestException(
                    "Officer is already mapped to this category");
        }

        category.getOfficers().add(officer);

        categoryRepository.save(category);
    }

    @Transactional(readOnly = true)
    public List<UserResponse> getOfficersByCategory(Long categoryId) {

        Category category = getCategoryById(categoryId);

        return category.getOfficers()
                .stream()
                .map(officer -> new UserResponse(
                        officer.getId(),
                        officer.getName(),
                        officer.getEmail(),
                        officer.getRole().name()
                ))
                .toList();
    }

    @Transactional
    public void removeOfficerFromCategory(
            Long categoryId, Long officerId) {

        Category category = getCategoryById(categoryId);

        User officer = userRepository.findById(officerId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "User not found with id: " + officerId));

        if (officer.getRole() != UserRole.OFFICER) {
            throw new BadRequestException(
                    "Selected user is not an officer");
        }

        boolean isMapped = category.getOfficers()
                .stream()
                .anyMatch(user -> user.getId().equals(officerId));

        if (!isMapped) {
            throw new BadRequestException(
                    "Officer is not mapped to this category");
        }

        boolean hasActiveIssues =
                issueRepository
                        .existsByAssignedToIdAndCategoryIdAndStatusNotIn(
                                officerId,
                                categoryId,
                                List.of(
                                        IssueStatus.RESOLVED,
                                        IssueStatus.VERIFIED,
                                        IssueStatus.REJECTED
                                )
                        );

        if (hasActiveIssues) {
            throw new BadRequestException(
                    "Cannot remove officer mapping while active issues are assigned under this category");
        }

        category.getOfficers()
                .removeIf(user -> user.getId().equals(officerId));

        categoryRepository.save(category);
    }

}