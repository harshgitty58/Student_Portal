package com.studentportal.controller;

import com.studentportal.dto.ApiResponse;
import com.studentportal.dto.EnrollmentDto;
import com.studentportal.service.EnrollmentService;
import com.studentportal.service.StudentService;
import com.studentportal.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/enrollments")
@RequiredArgsConstructor
public class EnrollmentController {

    private final EnrollmentService enrollmentService;
    private final UserService userService;
    private final StudentService studentService;

    @GetMapping("/my")
    public ResponseEntity<ApiResponse<List<EnrollmentDto>>> getMyEnrollments(@AuthenticationPrincipal UserDetails ud) {
        Long studentId = studentService.getStudentByUserId(userService.getCurrentUser(ud.getUsername()).getId()).getId();
        return ResponseEntity.ok(ApiResponse.success(enrollmentService.getStudentEnrollments(studentId)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<EnrollmentDto>>> getAllEnrollments() {
        return ResponseEntity.ok(ApiResponse.success(enrollmentService.getAllEnrollments()));
    }

    @GetMapping("/course/{courseId}")
    public ResponseEntity<ApiResponse<List<EnrollmentDto>>> getCourseEnrollments(@PathVariable Long courseId) {
        return ResponseEntity.ok(ApiResponse.success(enrollmentService.getCourseEnrollments(courseId)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<EnrollmentDto>> enroll(@RequestBody Map<String, Long> body,
                                                              @AuthenticationPrincipal UserDetails ud) {
        Long studentId = body.get("studentId");
        Long courseId = body.get("courseId");
        if (studentId == null) {
            studentId = studentService.getStudentByUserId(userService.getCurrentUser(ud.getUsername()).getId()).getId();
        }
        return ResponseEntity.ok(ApiResponse.success("Enrolled successfully", enrollmentService.enroll(studentId, courseId)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> drop(@PathVariable Long id) {
        enrollmentService.dropCourse(id);
        return ResponseEntity.ok(ApiResponse.success("Course dropped"));
    }
}
