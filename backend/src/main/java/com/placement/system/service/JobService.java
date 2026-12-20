
package com.placement.system.service;

import com.placement.system.model.Job;
import com.placement.system.repository.JobRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class JobService {

    private final JobRepository jobRepository;

    public JobService(JobRepository jobRepository) {
        this.jobRepository = jobRepository;
    }

    // Add a new job
    public Job addJob(Job job) {
        return jobRepository.save(job);
    }

    // Get all active jobs
    public List<Job> getActiveJobs() {
        return jobRepository.findByActiveTrue();
    }

    // Get job by ID
    public Job getJobById(Long id) {
        return jobRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Job not found!"));
    }
}
