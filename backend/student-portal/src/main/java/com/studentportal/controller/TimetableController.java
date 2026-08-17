package com.studentportal.controller;

import com.studentportal.dto.ApiResponse;
import com.studentportal.dto.TimetableDto;
import com.studentportal.service.StudentService;
import com.studentportal.service.TimetableService;
import com.studentportal.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/timetable")
@RequiredArgsConstructor
public class TimetableController {

    private final TimetableService timetableService;
    private final UserService userService;
    private final StudentService studentService;

    @GetMapping("/my")
    public ResponseEntity<ApiResponse<List<TimetableDto>>> getMyTimetable(@AuthenticationPrincipal UserDetails ud) {
        Long studentId = studentService.getStudentByUserId(userService.getCurrentUser(ud.getUsername()).getId()).getId();
        return ResponseEntity.ok(ApiResponse.success(timetableService.getStudentTimetable(studentId)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<TimetableDto>>> getAllTimetable() {
        return ResponseEntity.ok(ApiResponse.success(timetableService.getAllTimetable()));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<TimetableDto>> createEntry(@RequestBody TimetableDto dto) {
        return ResponseEntity.ok(ApiResponse.success("Entry created", timetableService.createEntry(dto)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<TimetableDto>> updateEntry(@PathVariable Long id, @RequestBody TimetableDto dto) {
        return ResponseEntity.ok(ApiResponse.success("Updated", timetableService.updateEntry(id, dto)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteEntry(@PathVariable Long id) {
        timetableService.deleteEntry(id);
        return ResponseEntity.ok(ApiResponse.success("Deleted"));
    }
}
