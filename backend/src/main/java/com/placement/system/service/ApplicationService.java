
package com.placement.system.service;

import com.placement.system.model.Application;
import com.placement.system.model.Student;
import com.placement.system.model.Job;

import com.placement.system.repository.ApplicationRepository;
import com.placement.system.repository.StudentRepository;
import com.placement.system.repository.JobRepository;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Set;

@Service
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final StudentRepository studentRepository;
    private final JobRepository jobRepository;

    private static final Set<String> ALLOWED_STATUSES =
            Set.of("PENDING", "SHORTLISTED", "SELECTED", "REJECTED");

    public ApplicationService(
            ApplicationRepository applicationRepository,
            StudentRepository studentRepository,
            JobRepository jobRepository) {

        this.applicationRepository = applicationRepository;
        this.studentRepository = studentRepository;
        this.jobRepository = jobRepository;
    }

    // Apply for a job
    public Application applyForJob(Long studentId, Long jobId) {

        Student student = studentRepository.findById(studentId)
                .orElseThrow(() ->
                    new RuntimeException("Student not found!"));

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() ->
                    new RuntimeException("Job not found!"));

        if (!job.isActive()) {
            throw new RuntimeException("This job is no longer active!");
        }

        if (applicationRepository.existsByStudentIdAndJobId(
                studentId, jobId)) {
            throw new RuntimeException(
                "You have already applied for this job!");
        }

        Application application = new Application();
        application.setStudent(student);
        application.setJob(job);
        application.setStatus("PENDING");

        return applicationRepository.save(application);
    }

    // Get all applications submitted by a student
    public List<Application> getStudentApplications(Long studentId) {

        if (!studentRepository.existsById(studentId)) {
            throw new RuntimeException("Student not found!");
        }

        return applicationRepository.findByStudentId(studentId);
    }

    // Admin: Get all applications
    public List<Application> getAllApplications() {
        return applicationRepository.findAll();
    }

    // Admin: Update application status
    public Application updateApplicationStatus(
            Long applicationId, String status) {

        if (status == null || !ALLOWED_STATUSES.contains(
                status.trim().toUpperCase())) {
            throw new RuntimeException("Invalid application status!");
        }

        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() ->
                    new RuntimeException("Application not found!"));

        application.setStatus(status.trim().toUpperCase());

        return applicationRepository.save(application);
    }
}
