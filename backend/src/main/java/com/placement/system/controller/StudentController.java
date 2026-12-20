
package com.placement.system.controller;

import com.placement.system.dto.ProfileUpdateRequest;
import com.placement.system.model.Student;
import com.placement.system.service.StudentService;

import java.io.IOException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/students")
@CrossOrigin(origins = "*")
public class StudentController {

    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    // STUDENT REGISTRATION
    @PostMapping("/register")
    public ResponseEntity<?> registerStudent(
            @RequestBody Student student) {

        try {
            Student savedStudent =
                    studentService.registerStudent(student);

            return ResponseEntity.status(HttpStatus.CREATED).body(
                Map.of(
                    "message", "Student registered successfully!",
                    "id", savedStudent.getId(),
                    "fullName", savedStudent.getFullName(),
                    "email", savedStudent.getEmail()
                )
            );

        } catch (RuntimeException exception) {
            return ResponseEntity.badRequest().body(
                Map.of("message", exception.getMessage())
            );
        }
    }

    // STUDENT LOGIN
    @PostMapping("/login")
    public ResponseEntity<?> loginStudent(
            @RequestBody Map<String, String> request) {

        try {
            Student student = studentService.loginStudent(
                    request.get("email"),
                    request.get("password")
            );

            return ResponseEntity.ok(
                Map.of(
                    "message", "Login successful!",
                    "id", student.getId(),
                    "fullName", student.getFullName(),
                    "email", student.getEmail()
                )
            );

        } catch (RuntimeException exception) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(
                Map.of("message", exception.getMessage())
            );
        }
    }

    // UPDATE STUDENT PROFILE
    @PutMapping("/{studentId}/profile")
    public ResponseEntity<?> updateProfile(
            @PathVariable Long studentId,
            @RequestBody ProfileUpdateRequest request) {

        try {
            Student updatedStudent =
                    studentService.updateProfile(studentId, request);

            return ResponseEntity.ok(
                Map.of(
                    "message", "Profile updated successfully!",
                    "id", updatedStudent.getId(),
                    "fullName", updatedStudent.getFullName(),
                    "email", updatedStudent.getEmail(),
                    "phone", updatedStudent.getPhone() == null ? "" : updatedStudent.getPhone(),
                    "department", updatedStudent.getDepartment() == null ? "" : updatedStudent.getDepartment(),
                    "graduationYear", updatedStudent.getGraduationYear() == null ? 0 : updatedStudent.getGraduationYear(),
                    "cgpa", updatedStudent.getCgpa() == null ? 0.0 : updatedStudent.getCgpa(),
                    "skills", updatedStudent.getSkills() == null ? "" : updatedStudent.getSkills()
                )
            );

        } catch (RuntimeException exception) {
            return ResponseEntity.badRequest().body(
                Map.of("message", exception.getMessage())
            );
        }
    }

    // GET STUDENT PROFILE
    @GetMapping("/{studentId}")
    public ResponseEntity<?> getStudentProfile(
            @PathVariable Long studentId) {

        try {
            Student student = studentService.getStudentById(studentId);

            Map<String, Object> profile = new HashMap<>();
            profile.put("id", student.getId());
            profile.put("fullName", student.getFullName());
            profile.put("email", student.getEmail());
            profile.put("phone", student.getPhone());
            profile.put("department", student.getDepartment());
            profile.put("graduationYear", student.getGraduationYear());
            profile.put("cgpa", student.getCgpa());
            profile.put("skills", student.getSkills());

            return ResponseEntity.ok(profile);

        } catch (RuntimeException exception) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(
                Map.of("message", exception.getMessage())
            );
        }
    }

    // UPLOAD STUDENT PROFILE PHOTO
    @PostMapping(
        value = "/{studentId}/photo",
        consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<?> uploadProfilePhoto(
            @PathVariable Long studentId,
            @RequestParam("photo") MultipartFile photo) {

        try {
            studentService.updateProfilePhoto(
                    studentId,
                    photo.getBytes()
            );

            return ResponseEntity.ok(
                Map.of("message", "Profile photo uploaded successfully!")
            );

        } catch (IOException | RuntimeException exception) {
            return ResponseEntity.badRequest().body(
                Map.of("message", exception.getMessage())
            );
        }
    }

    // GET STUDENT PROFILE PHOTO
    @GetMapping("/{studentId}/photo")
    public ResponseEntity<byte[]> getProfilePhoto(
            @PathVariable Long studentId) {

        try {
            Student student = studentService.getStudentById(studentId);
            byte[] photo = student.getProfilePhoto();

            if (photo == null || photo.length == 0) {
                return ResponseEntity.notFound().build();
            }

            return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(photo);

        } catch (RuntimeException exception) {
            return ResponseEntity.notFound().build();
        }
    }

    // GET ALL STUDENTS
    @GetMapping
    public ResponseEntity<?> getAllStudents() {

        List<Map<String, Object>> students = new ArrayList<>();

        for (Student student : studentService.getAllStudents()) {

            Map<String, Object> data = new HashMap<>();
            data.put("id", student.getId());
            data.put("fullName", student.getFullName());
            data.put("email", student.getEmail());
            data.put("phone", student.getPhone());
            data.put("department", student.getDepartment());
            data.put("graduationYear", student.getGraduationYear());
            data.put("cgpa", student.getCgpa());
            data.put("skills", student.getSkills());

            students.add(data);
        }

        return ResponseEntity.ok(students);
    }

    // DELETE STUDENT
    @DeleteMapping("/{studentId}")
    public ResponseEntity<?> deleteStudent(
            @PathVariable Long studentId) {

        try {
            studentService.deleteStudent(studentId);

            return ResponseEntity.ok(
                Map.of(
                    "message",
                    "Student and associated applications deleted successfully!"
                )
            );

        } catch (RuntimeException exception) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(
                Map.of("message", exception.getMessage())
            );
        }
    }
}
