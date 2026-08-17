package com.studentportal.controller;

import com.studentportal.dto.ApiResponse;
import com.studentportal.dto.AttendanceDto;
import com.studentportal.service.AttendanceService;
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
@RequestMapping("/api/attendance")
@RequiredArgsConstructor
public class AttendanceController {

    private final AttendanceService attendanceService;
    private final UserService userService;
    private final StudentService studentService;

    @GetMapping("/my")
    public ResponseEntity<ApiResponse<List<AttendanceDto>>> getMyAttendance(@AuthenticationPrincipal UserDetails ud) {
        Long studentId = studentService.getStudentByUserId(userService.getCurrentUser(ud.getUsername()).getId()).getId();
        return ResponseEntity.ok(ApiResponse.success(attendanceService.getStudentAttendance(studentId)));
    }

    @GetMapping("/my/summary")
    public ResponseEntity<ApiResponse<List<AttendanceDto>>> getMyAttendanceSummary(@AuthenticationPrincipal UserDetails ud) {
        Long studentId = studentService.getStudentByUserId(userService.getCurrentUser(ud.getUsername()).getId()).getId();
        return ResponseEntity.ok(ApiResponse.success(attendanceService.getAttendanceSummary(studentId)));
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<ApiResponse<List<AttendanceDto>>> getStudentAttendance(@PathVariable Long studentId) {
        return ResponseEntity.ok(ApiResponse.success(attendanceService.getStudentAttendance(studentId)));
    }

    @GetMapping("/student/{studentId}/summary")
    public ResponseEntity<ApiResponse<List<AttendanceDto>>> getStudentAttendanceSummary(@PathVariable Long studentId) {
        return ResponseEntity.ok(ApiResponse.success(attendanceService.getAttendanceSummary(studentId)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<AttendanceDto>> markAttendance(@RequestBody AttendanceDto dto) {
        return ResponseEntity.ok(ApiResponse.success("Attendance marked", attendanceService.markAttendance(dto)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<AttendanceDto>> updateAttendance(@PathVariable Long id,
                                                                        @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(ApiResponse.success("Updated", attendanceService.updateAttendance(id, body.get("status"))));
    }
}
