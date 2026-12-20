
package com.placement.system.service;

import com.placement.system.model.Company;
import com.placement.system.repository.CompanyRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CompanyService {

    private final CompanyRepository companyRepository;

    public CompanyService(CompanyRepository companyRepository) {
        this.companyRepository = companyRepository;
    }

    // Add Company
    public Company addCompany(Company company) {

        if (company.getCompanyName() == null ||
                company.getCompanyName().trim().isEmpty()) {
            throw new RuntimeException("Company name is required!");
        }

        if (companyRepository.existsByCompanyName(
                company.getCompanyName().trim())) {
            throw new RuntimeException("Company already exists!");
        }

        company.setCompanyName(company.getCompanyName().trim());

        return companyRepository.save(company);
    }

    // Get All Companies
    public List<Company> getAllCompanies() {
        return companyRepository.findAll();
    }

    // Get Company By ID
    public Company getCompanyById(Long id) {
        return companyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Company not found!"));
    }

    // Update Company
    public Company updateCompany(Long id, Company updatedCompany) {

        Company company = getCompanyById(id);

        if (updatedCompany.getCompanyName() == null ||
                updatedCompany.getCompanyName().trim().isEmpty()) {
            throw new RuntimeException("Company name is required!");
        }

        String newName = updatedCompany.getCompanyName().trim();

        boolean duplicate = companyRepository.existsByCompanyName(newName)
                && !company.getCompanyName().equalsIgnoreCase(newName);

        if (duplicate) {
            throw new RuntimeException("Company name already exists!");
        }

        company.setCompanyName(newName);
        company.setIndustry(updatedCompany.getIndustry());
        company.setLocation(updatedCompany.getLocation());
        company.setWebsite(updatedCompany.getWebsite());
        company.setDescription(updatedCompany.getDescription());
        company.setContactEmail(updatedCompany.getContactEmail());
        company.setContactPhone(updatedCompany.getContactPhone());

        return companyRepository.save(company);
    }

    // Delete Company
    public void deleteCompany(Long id) {
        Company company = getCompanyById(id);
        companyRepository.delete(company);
    }
}
