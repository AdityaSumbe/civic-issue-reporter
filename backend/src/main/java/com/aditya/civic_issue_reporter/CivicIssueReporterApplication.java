package com.aditya.civic_issue_reporter;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class CivicIssueReporterApplication {

	public static void main(String[] args) {
		SpringApplication.run(CivicIssueReporterApplication.class, args);
	}

}
