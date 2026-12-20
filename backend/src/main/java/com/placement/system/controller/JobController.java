
package com.placement.system.controller;

import com.placement.system.model.Job;
import com.placement.system.service.JobService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/jobs")
@CrossOrigin(origins = "*")
public class JobController {

    private final JobService jobService;

    public JobController(JobService jobService) {
        this.jobService = jobService;
    }

    // Add a new job
    @PostMapping
    public ResponseEntity<?> addJob(@RequestBody Job job) {
        try {
            Job savedJob = jobService.addJob(job);
            return ResponseEntity.status(HttpStatus.CREATED).body(savedJob);
        } catch (RuntimeException exception) {
            return ResponseEntity.badRequest().body(
                Map.of("message", exception.getMessage())
            );
        }
    }

    // Get all active jobs
    @GetMapping
    public ResponseEntity<List<Job>> getAllJobs() {
        return ResponseEntity.ok(jobService.getActiveJobs());
    }

    // Get job by ID
    @GetMapping("/{id}")
    public ResponseEntity<?> getJobById(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(jobService.getJobById(id));
        } catch (RuntimeException exception) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(
                Map.of("message", exception.getMessage())
            );
        }
    }
}
