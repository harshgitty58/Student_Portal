package com.studentportal.controller;

import com.studentportal.dto.*;
import com.studentportal.service.StudentService;
import com.studentportal.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/students")
@RequiredArgsConstructor
public class StudentController {

    private final StudentService studentService;
    private final UserService userService;

    /** Student: get own profile */
    @GetMapping("/me")
    public ResponseEntity<ApiResponse<StudentDto>> getMyProfile(@AuthenticationPrincipal UserDetails userDetails) {
        UserDto user = userService.getCurrentUser(userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success(studentService.getStudentByUserId(user.getId())));
    }

    /** Admin: get all students */
    @GetMapping
    public ResponseEntity<ApiResponse<List<StudentDto>>> getAllStudents() {
        return ResponseEntity.ok(ApiResponse.success(studentService.getAllStudents()));
    }

    /** Admin: get student by ID */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<StudentDto>> getStudent(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(studentService.getStudentById(id)));
    }

    /** Student or Admin: update student profile */
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<StudentDto>> updateStudent(@PathVariable Long id,
                                                                  @RequestBody UpdateStudentRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Updated", studentService.updateStudent(id, request)));
    }

    /** Admin: delete student */
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteStudent(@PathVariable Long id) {
        studentService.deleteStudent(id);
        return ResponseEntity.ok(ApiResponse.success("Student deleted"));
    }
}
