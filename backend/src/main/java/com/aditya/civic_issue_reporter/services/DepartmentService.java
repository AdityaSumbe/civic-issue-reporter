
package com.aditya.civic_issue_reporter.services;

import com.aditya.civic_issue_reporter.dto.DepartmentRequest;
import com.aditya.civic_issue_reporter.entity.Department;
import com.aditya.civic_issue_reporter.entity.IssueStatus;
import com.aditya.civic_issue_reporter.repository.DepartmentRepository;
import com.aditya.civic_issue_reporter.repository.IssueRepository;
import com.aditya.civic_issue_reporter.exception.BadRequestException;
import com.aditya.civic_issue_reporter.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class DepartmentService {

    private final DepartmentRepository departmentRepository;
    private final IssueRepository issueRepository;

    public DepartmentService(
            DepartmentRepository departmentRepository,
            IssueRepository issueRepository
    ) {
        this.departmentRepository = departmentRepository;
        this.issueRepository = issueRepository;
    }

    @Transactional(readOnly = true)
    public List<Department> getAllDepartments() {
        return departmentRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Department getDepartmentById(Long id) {
        return departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Department not found with id: " + id
                ));
    }

    @Transactional
    public Department createDepartment(DepartmentRequest request) {

        String name = request.getName().trim();

        if (departmentRepository.existsByNameIgnoreCase(name)) {
            throw new BadRequestException(
                    "Department already exists"
            );
        }

        Department department = new Department();

        department.setName(name);
        department.setDescription(request.getDescription());
        department.setContactEmail(request.getContactEmail());
        department.setActive(true);

        return departmentRepository.save(department);
    }

    @Transactional
    public Department updateDepartment(
            Long id,
            DepartmentRequest request
    ) {
        Department department = getDepartmentById(id);

        String name = request.getName().trim();

        if (departmentRepository
                .existsByNameIgnoreCaseAndIdNot(name, id)) {
            throw new BadRequestException(
                    "Department name already exists"
            );
        }

        department.setName(name);
        department.setDescription(request.getDescription());
        department.setContactEmail(request.getContactEmail());

        return departmentRepository.save(department);
    }

    @Transactional
    public Department deactivateDepartment(Long id) {

        Department department = getDepartmentById(id);

        if (!department.isActive()) {
            return department;
        }

        boolean hasActiveIssues =
                issueRepository.existsByDepartmentIdAndStatusNotIn(
                        id,
                        List.of(
                                IssueStatus.RESOLVED,
                                IssueStatus.VERIFIED,
                                IssueStatus.REJECTED
                        )
                );

        if (hasActiveIssues) {
            throw new BadRequestException(
                    "Cannot deactivate department with unresolved issues"
            );
        }

        department.setActive(false);

        return departmentRepository.save(department);
    }

    @Transactional
    public Department activateDepartment(Long id) {

        Department department = getDepartmentById(id);

        if (department.isActive()) {
            return department;
        }

        department.setActive(true);

        return departmentRepository.save(department);
    }

    @Transactional
    public void deleteDepartment(Long id) {
        deactivateDepartment(id);
    }
}
