
package com.placement.system.controller;

import com.placement.system.model.Admin;
import com.placement.system.service.AdminService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;


import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @PostMapping("/register")
    public ResponseEntity<?> registerAdmin(@RequestBody Admin admin) {
        try {
            Admin savedAdmin = adminService.registerAdmin(admin);

            return ResponseEntity.status(HttpStatus.CREATED).body(
                Map.of(
                    "message", "Admin registered successfully!",
                    "id", savedAdmin.getId(),
                    "fullName", savedAdmin.getFullName(),
                    "email", savedAdmin.getEmail()
                )
            );

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> loginAdmin(@RequestBody Map<String, String> request) {
        try {
            Admin admin = adminService.loginAdmin(
                    request.get("email"),
                    request.get("password")
            );

            return ResponseEntity.ok(
                Map.of(
                    "message", "Admin login successful!",
                    "id", admin.getId(),
                    "fullName", admin.getFullName(),
                    "email", admin.getEmail()
                )
            );

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/{id}/profile")
    public ResponseEntity<?> updateProfile(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {
        try {
            Admin admin = adminService.updateProfile(
                    id,
                    request.get("fullName"),
                    request.get("email"),
                    request.get("currentPassword")
            );

            return ResponseEntity.ok(Map.of(
                    "message", "Profile updated successfully!",
                    "id", admin.getId(),
                    "fullName", admin.getFullName(),
                    "email", admin.getEmail()
            ));

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/{id}/password")
    public ResponseEntity<?> changePassword(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {
        try {
            adminService.changePassword(
                    id,
                    request.get("currentPassword"),
                    request.get("newPassword")
            );

            return ResponseEntity.ok(Map.of(
                    "message", "Password updated successfully!"
            ));

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }
}
