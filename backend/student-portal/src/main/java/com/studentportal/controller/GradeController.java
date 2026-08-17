package com.studentportal.controller;

import com.studentportal.dto.ApiResponse;
import com.studentportal.dto.GradeDto;
import com.studentportal.service.GradeService;
import com.studentportal.service.StudentService;
import com.studentportal.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/grades")
@RequiredArgsConstructor
public class GradeController {

    private final GradeService gradeService;
    private final UserService userService;
    private final StudentService studentService;

    @GetMapping("/my")
    public ResponseEntity<ApiResponse<List<GradeDto>>> getMyGrades(
            @AuthenticationPrincipal UserDetails ud,
            @RequestParam(required = false) String semester) {
        Long studentId = studentService.getStudentByUserId(userService.getCurrentUser(ud.getUsername()).getId()).getId();
        List<GradeDto> grades = semester != null
                ? gradeService.getStudentGradesBySemester(studentId, semester)
                : gradeService.getStudentGrades(studentId);
        return ResponseEntity.ok(ApiResponse.success(grades));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<GradeDto>>> getAllGrades() {
        return ResponseEntity.ok(ApiResponse.success(gradeService.getAllGrades()));
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<ApiResponse<List<GradeDto>>> getStudentGrades(@PathVariable Long studentId,
                                                                          @RequestParam(required = false) String semester) {
        List<GradeDto> grades = semester != null
                ? gradeService.getStudentGradesBySemester(studentId, semester)
                : gradeService.getStudentGrades(studentId);
        return ResponseEntity.ok(ApiResponse.success(grades));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<GradeDto>> createOrUpdateGrade(@RequestBody GradeDto dto) {
        return ResponseEntity.ok(ApiResponse.success("Grade saved", gradeService.createOrUpdateGrade(dto)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteGrade(@PathVariable Long id) {
        gradeService.deleteGrade(id);
        return ResponseEntity.ok(ApiResponse.success("Grade deleted"));
    }
}
