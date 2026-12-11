package com.aditya.civic_issue_reporter.services;

import com.aditya.civic_issue_reporter.entity.User;
import com.aditya.civic_issue_reporter.entity.UserRole;
import com.aditya.civic_issue_reporter.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import com.aditya.civic_issue_reporter.exception.BadRequestException;
import com.aditya.civic_issue_reporter.exception.ResourceNotFoundException;
import com.aditya.civic_issue_reporter.dto.CreateOfficerRequest;
import com.aditya.civic_issue_reporter.dto.UserResponse;
import org.springframework.transaction.annotation.Transactional;
import java.nio.charset.StandardCharsets;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public User registerCitizen(User user) {

        if (userRepository.existsByEmail(user.getEmail())) {
            throw new BadRequestException("Email already registered");
        }

        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setRole(UserRole.CITIZEN);

        return userRepository.save(user);
    }

    public User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found with id: " + id));
    }

    public User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found with email: " + email));
    }

    @Transactional
    public UserResponse createOfficer(CreateOfficerRequest request) {

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email already registered");
        }

        if (request.getPassword()
                .getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new BadRequestException(
                    "Password must not exceed 72 bytes"
            );
        }

        User officer = new User();

        officer.setName(request.getName());
        officer.setEmail(request.getEmail());
        officer.setPassword(
                passwordEncoder.encode(request.getPassword())
        );
        officer.setRole(UserRole.OFFICER);

        User savedOfficer = userRepository.save(officer);

        return new UserResponse(
                savedOfficer.getId(),
                savedOfficer.getName(),
                savedOfficer.getEmail(),
                savedOfficer.getRole().name()
        );
    }

    @Transactional(readOnly = true)
    public List<UserResponse> getAllOfficers() {

        return userRepository.findByRole(UserRole.OFFICER)
                .stream()
                .map(officer -> new UserResponse(
                        officer.getId(),
                        officer.getName(),
                        officer.getEmail(),
                        officer.getRole().name()
                ))
                .toList();
    }



    public List<User> getAllUsers() {
        return userRepository.findAll();
    }
}
