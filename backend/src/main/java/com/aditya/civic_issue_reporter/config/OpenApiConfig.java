package com.aditya.civic_issue_reporter.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.security.SecurityRequirement;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    private static final String SECURITY_SCHEME_NAME =
            "bearerAuth";

    @Bean
    public OpenAPI civicIssueReporterOpenAPI() {

        return new OpenAPI()

                .info(new Info()
                        .title("Civic Issue Reporter API")
                        .version("1.0.0")
                        .description("""
                                REST API for an AI-powered civic issue
                                reporting and management system.

                                Features:
                                - JWT Authentication
                                - Role-Based Access Control
                                - AI Issue Classification
                                - Automatic Officer Assignment
                                - Issue Lifecycle Management
                                - SLA Tracking and Escalation
                                - Department and Category Management
                                - Notification Management
                                - Dashboard and Analytics
                                - Secure Image Upload and Storage

                                Supported Roles:
                                - CITIZEN
                                - OFFICER
                                - ADMIN
                                """))

                .addSecurityItem(
                        new SecurityRequirement()
                                .addList(SECURITY_SCHEME_NAME)
                )

                .components(
                        new Components()
                                .addSecuritySchemes(
                                        SECURITY_SCHEME_NAME,
                                        new SecurityScheme()
                                                .name(SECURITY_SCHEME_NAME)
                                                .type(SecurityScheme.Type.HTTP)
                                                .scheme("bearer")
                                                .bearerFormat("JWT")
                                )
                );
    }
}