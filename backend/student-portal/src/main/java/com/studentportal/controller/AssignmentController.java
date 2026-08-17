package com.studentportal.controller;

import com.studentportal.dto.ApiResponse;
import com.studentportal.dto.AssignmentDto;
import com.studentportal.dto.SubmissionDto;
import com.studentportal.service.AssignmentService;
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
@RequestMapping("/api/assignments")
@RequiredArgsConstructor
public class AssignmentController {

    private final AssignmentService assignmentService;
    private final UserService userService;
    private final StudentService studentService;

    @GetMapping("/my")
    public ResponseEntity<ApiResponse<List<AssignmentDto>>> getMyAssignments(@AuthenticationPrincipal UserDetails ud) {
        Long studentId = studentService.getStudentByUserId(userService.getCurrentUser(ud.getUsername()).getId()).getId();
        return ResponseEntity.ok(ApiResponse.success(assignmentService.getStudentAssignments(studentId)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<AssignmentDto>>> getAllAssignments() {
        return ResponseEntity.ok(ApiResponse.success(assignmentService.getAllAssignments()));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<AssignmentDto>> create(@RequestBody AssignmentDto dto) {
        return ResponseEntity.ok(ApiResponse.success("Assignment created", assignmentService.createAssignment(dto)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<AssignmentDto>> update(@PathVariable Long id, @RequestBody AssignmentDto dto) {
        return ResponseEntity.ok(ApiResponse.success("Updated", assignmentService.updateAssignment(id, dto)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        assignmentService.deleteAssignment(id);
        return ResponseEntity.ok(ApiResponse.success("Deleted"));
    }

    @PostMapping("/{id}/submit")
    public ResponseEntity<ApiResponse<SubmissionDto>> submit(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal UserDetails ud) {
        Long studentId = studentService.getStudentByUserId(userService.getCurrentUser(ud.getUsername()).getId()).getId();
        return ResponseEntity.ok(ApiResponse.success("Submitted", assignmentService.submitAssignment(
                id, studentId, body.get("fileUrl"), body.get("notes"))));
    }

    @GetMapping("/{id}/submissions")
    public ResponseEntity<ApiResponse<List<SubmissionDto>>> getSubmissions(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(assignmentService.getSubmissionsByAssignment(id)));
    }

    @PutMapping("/submissions/{submissionId}/grade")
    public ResponseEntity<ApiResponse<SubmissionDto>> grade(@PathVariable Long submissionId,
                                                             @RequestBody Map<String, Double> body) {
        return ResponseEntity.ok(ApiResponse.success("Graded", assignmentService.gradeSubmission(submissionId, body.get("marks"))));
    }
}
