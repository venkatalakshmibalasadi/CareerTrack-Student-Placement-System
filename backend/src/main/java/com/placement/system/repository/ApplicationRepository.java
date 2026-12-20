

package com.placement.system.repository;

import com.placement.system.model.Application;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ApplicationRepository extends JpaRepository<Application, Long> {

    // Get all applications submitted by a student
    List<Application> findByStudentId(Long studentId);

    // Check whether a student already applied for a job
    boolean existsByStudentIdAndJobId(Long studentId, Long jobId);

    // Delete all applications belonging to a student
    void deleteByStudentId(Long studentId);
}
