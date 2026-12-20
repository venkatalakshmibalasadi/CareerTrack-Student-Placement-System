
package com.placement.system.repository;

import com.placement.system.model.Company;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CompanyRepository extends JpaRepository<Company, Long> {

    Optional<Company> findByCompanyName(String companyName);

    boolean existsByCompanyName(String companyName);
}
