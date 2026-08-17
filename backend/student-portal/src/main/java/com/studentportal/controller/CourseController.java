package com.studentportal.controller;

import com.studentportal.dto.ApiResponse;
import com.studentportal.dto.CourseDto;
import com.studentportal.entity.Role;
import com.studentportal.service.CourseService;
import com.studentportal.service.StudentService;
import com.studentportal.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/courses")
@RequiredArgsConstructor
public class CourseController {

    private final CourseService courseService;
    private final UserService userService;
    private final StudentService studentService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<CourseDto>>> getAllCourses(@AuthenticationPrincipal UserDetails userDetails) {
        Long studentId = null;
        var user = userService.getCurrentUser(userDetails.getUsername());
        if ("STUDENT".equals(user.getRole())) {
            studentId = studentService.getStudentByUserId(user.getId()).getId();
        }
        return ResponseEntity.ok(ApiResponse.success(courseService.getAllCourses(studentId)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<CourseDto>> getCourse(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(courseService.getCourseById(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<CourseDto>> createCourse(@RequestBody CourseDto dto) {
        return ResponseEntity.ok(ApiResponse.success("Course created", courseService.createCourse(dto)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<CourseDto>> updateCourse(@PathVariable Long id, @RequestBody CourseDto dto) {
        return ResponseEntity.ok(ApiResponse.success("Course updated", courseService.updateCourse(id, dto)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteCourse(@PathVariable Long id) {
        courseService.deleteCourse(id);
        return ResponseEntity.ok(ApiResponse.success("Course deleted"));
    }
}
