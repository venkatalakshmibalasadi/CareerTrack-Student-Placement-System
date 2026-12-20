
package com.placement.system.controller;

import com.placement.system.model.Application;
import com.placement.system.service.ApplicationService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.ArrayList;
import java.util.LinkedHashMap;

@RestController
@RequestMapping("/api/applications")
@CrossOrigin(origins = "*")
public class ApplicationController {

    private final ApplicationService applicationService;

    public ApplicationController(ApplicationService applicationService) {
        this.applicationService = applicationService;
    }

    // Student: Apply for a job
    @PostMapping("/apply")
    public ResponseEntity<?> applyForJob(
            @RequestParam Long studentId,
            @RequestParam Long jobId) {

        try {
            Application application =
                    applicationService.applyForJob(studentId, jobId);

            return ResponseEntity.status(HttpStatus.CREATED).body(
                Map.of(
                    "message", "Job application submitted successfully!",
                    "applicationId", application.getId(),
                    "status", application.getStatus()
                )
            );

        } catch (RuntimeException exception) {
            return ResponseEntity.badRequest().body(
                Map.of("message", exception.getMessage())
            );
        }
    }

    // Student: View their applications
    @GetMapping("/student/{studentId}")
    public ResponseEntity<?> getStudentApplications(
            @PathVariable Long studentId) {

        try {
            List<Application> applications =
                    applicationService.getStudentApplications(studentId);

            return ResponseEntity.ok(formatApplications(applications));

        } catch (RuntimeException exception) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(
                Map.of("message", exception.getMessage())
            );
        }
    }

    // Admin: View all applications
    @GetMapping
    public ResponseEntity<?> getAllApplications() {

        List<Application> applications =
                applicationService.getAllApplications();

        return ResponseEntity.ok(formatApplications(applications));
    }

    // Admin: Update application status
    @PutMapping("/{applicationId}/status")
    public ResponseEntity<?> updateApplicationStatus(
            @PathVariable Long applicationId,
            @RequestBody Map<String, String> request) {

        try {
            Application application =
                    applicationService.updateApplicationStatus(
                            applicationId,
                            request.get("status")
                    );

            return ResponseEntity.ok(
                Map.of(
                    "message", "Application status updated successfully!",
                    "applicationId", application.getId(),
                    "status", application.getStatus()
                )
            );

        } catch (RuntimeException exception) {
            return ResponseEntity.badRequest().body(
                Map.of("message", exception.getMessage())
            );
        }
    }

    // Format application details for frontend
    private List<Map<String, Object>> formatApplications(
            List<Application> applications) {

        List<Map<String, Object>> result = new ArrayList<>();

        for (Application application : applications) {

            Map<String, Object> studentDetails = new LinkedHashMap<>();
            studentDetails.put("id", application.getStudent().getId());
            studentDetails.put("fullName",
                    application.getStudent().getFullName());
            studentDetails.put("email",
                    application.getStudent().getEmail());
            studentDetails.put("department",
                    application.getStudent().getDepartment());
            studentDetails.put("cgpa",
                    application.getStudent().getCgpa());

            Map<String, Object> jobDetails = new LinkedHashMap<>();
            jobDetails.put("id", application.getJob().getId());
            jobDetails.put("jobTitle",
                    application.getJob().getJobTitle());
            jobDetails.put("companyName",
                    application.getJob().getCompanyName());

            Map<String, Object> item = new LinkedHashMap<>();
            item.put("applicationId", application.getId());
            item.put("student", studentDetails);
            item.put("job", jobDetails);
            item.put("status", application.getStatus());
            item.put("appliedAt", application.getAppliedAt());

            result.add(item);
        }

        return result;
    }
}
