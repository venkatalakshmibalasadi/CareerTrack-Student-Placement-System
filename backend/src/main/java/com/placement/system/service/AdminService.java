
package com.placement.system.service;

import com.placement.system.model.Admin;
import com.placement.system.repository.AdminRepository;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AdminService {

    private final AdminRepository adminRepository;
    private final BCryptPasswordEncoder passwordEncoder =
            new BCryptPasswordEncoder();

    public AdminService(AdminRepository adminRepository) {
        this.adminRepository = adminRepository;
    }

    public Admin registerAdmin(Admin admin) {
        if (adminRepository.existsByEmail(admin.getEmail())) {
            throw new RuntimeException("Admin email already exists!");
        }

        admin.setPassword(passwordEncoder.encode(admin.getPassword()));
        return adminRepository.save(admin);
    }

    public Admin loginAdmin(String email, String password) {
        Admin admin = adminRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Admin not found!"));

        if (!passwordEncoder.matches(password, admin.getPassword())) {
            throw new RuntimeException("Invalid password!");
        }

        return admin;
    }

    public Admin updateProfile(Long id, String fullName,
                               String email, String currentPassword) {

        Admin admin = adminRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Admin not found!"));

        if (!passwordEncoder.matches(currentPassword, admin.getPassword())) {
            throw new RuntimeException("Current password is incorrect!");
        }

        if (fullName == null || fullName.isBlank()
                || email == null || email.isBlank()) {
            throw new RuntimeException("Name and email are required!");
        }

        adminRepository.findByEmail(email.trim()).ifPresent(existing -> {
            if (!existing.getId().equals(id)) {
                throw new RuntimeException("Email already exists!");
            }
        });

        admin.setFullName(fullName.trim());
        admin.setEmail(email.trim());

        return adminRepository.save(admin);
    }

    public void changePassword(Long id, String currentPassword,
                               String newPassword) {

        Admin admin = adminRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Admin not found!"));

        if (!passwordEncoder.matches(currentPassword, admin.getPassword())) {
            throw new RuntimeException("Current password is incorrect!");
        }

        if (newPassword == null || newPassword.length() < 8) {
            throw new RuntimeException("New password must contain at least 8 characters!");
        }

        admin.setPassword(passwordEncoder.encode(newPassword));
        adminRepository.save(admin);
    }
}
