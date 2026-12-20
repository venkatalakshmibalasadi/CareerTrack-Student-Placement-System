
package com.placement.system.service;

import com.placement.system.dto.ProfileUpdateRequest;
import com.placement.system.model.Student;
import com.placement.system.repository.StudentRepository;
import com.placement.system.repository.ApplicationRepository;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class StudentService {

    private final StudentRepository studentRepository;
    private final ApplicationRepository applicationRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    public StudentService(
            StudentRepository studentRepository,
            ApplicationRepository applicationRepository) {

        this.studentRepository = studentRepository;
        this.applicationRepository = applicationRepository;
        this.passwordEncoder = new BCryptPasswordEncoder();
    }

    // STUDENT REGISTRATION
    public Student registerStudent(Student student) {

        if (studentRepository.existsByEmail(student.getEmail())) {
            throw new RuntimeException("Email already registered!");
        }

        student.setPassword(
            passwordEncoder.encode(student.getPassword())
        );

        return studentRepository.save(student);
    }

    // STUDENT LOGIN
    public Student loginStudent(String email, String password) {

        Student student = studentRepository.findByEmail(email)
            .orElseThrow(() ->
                new RuntimeException("Student not found!")
            );

        if (!passwordEncoder.matches(password, student.getPassword())) {
            throw new RuntimeException("Invalid password!");
        }

        return student;
    }

    // GET STUDENT PROFILE
    public Student getStudentById(Long studentId) {

        return studentRepository.findById(studentId)
            .orElseThrow(() ->
                new RuntimeException("Student not found!")
            );
    }

    // UPDATE STUDENT PROFILE
    public Student updateProfile(
            Long studentId,
            ProfileUpdateRequest request) {

        Student student = getStudentById(studentId);

        if (request.getFullName() == null ||
            request.getFullName().isBlank()) {
            throw new RuntimeException("Full name is required!");
        }

        if (request.getEmail() == null ||
            request.getEmail().isBlank()) {
            throw new RuntimeException("Email is required!");
        }

        // CHECK DUPLICATE EMAIL
        studentRepository.findByEmail(request.getEmail().trim())
            .ifPresent(existingStudent -> {
                if (!existingStudent.getId().equals(studentId)) {
                    throw new RuntimeException(
                        "Email already registered!"
                    );
                }
            });

        // UPDATE PERSONAL DETAILS
        student.setFullName(request.getFullName().trim());
        student.setEmail(request.getEmail().trim());
        student.setPhone(request.getPhone());
        student.setDepartment(request.getDepartment());
        student.setGraduationYear(request.getGraduationYear());
        student.setCgpa(request.getCgpa());
        student.setSkills(request.getSkills());

        // CHANGE PASSWORD IF REQUESTED
        if (request.getNewPassword() != null &&
            !request.getNewPassword().isBlank()) {

            if (request.getCurrentPassword() == null ||
                !passwordEncoder.matches(
                    request.getCurrentPassword(),
                    student.getPassword()
                )) {
                throw new RuntimeException(
                    "Current password is incorrect!"
                );
            }

            if (request.getNewPassword().length() < 8) {
                throw new RuntimeException(
                    "New password must contain at least 8 characters!"
                );
            }

            student.setPassword(
                passwordEncoder.encode(request.getNewPassword())
            );
        }

        return studentRepository.save(student);
    }

    // SAVE STUDENT PROFILE PHOTO
    public Student updateProfilePhoto(Long studentId, byte[] photo) {

        Student student = getStudentById(studentId);

        if (photo == null || photo.length == 0) {
            throw new RuntimeException("Please select a photo!");
        }

        if (photo.length > 5 * 1024 * 1024) {
            throw new RuntimeException(
                "Photo size must be less than 5 MB!"
            );
        }

        student.setProfilePhoto(photo);

        return studentRepository.save(student);
    }

    // GET ALL STUDENTS
    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    // DELETE STUDENT AND ASSOCIATED APPLICATIONS
    @Transactional
    public void deleteStudent(Long studentId) {

        Student student = getStudentById(studentId);

        applicationRepository.deleteByStudentId(studentId);

        studentRepository.delete(student);
    }
}
