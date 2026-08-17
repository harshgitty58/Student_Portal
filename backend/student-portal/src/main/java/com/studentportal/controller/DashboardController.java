package com.studentportal.controller;

import com.studentportal.dto.ApiResponse;
import com.studentportal.dto.DashboardStats;
import com.studentportal.entity.Role;
import com.studentportal.repository.*;
import com.studentportal.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final UserService userService;
    private final StudentService studentService;
    private final StudentRepository studentRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final FeeRepository feeRepository;
    private final AnnouncementRepository announcementRepository;
    private final AttendanceService attendanceService;
    private final FeeService feeService;

    @GetMapping
    public ResponseEntity<ApiResponse<DashboardStats>> getStats(@AuthenticationPrincipal UserDetails ud) {
        var user = userService.getCurrentUser(ud.getUsername());
        DashboardStats stats = new DashboardStats();

        if ("ADMIN".equalsIgnoreCase(user.getRole()) || "ROLE_ADMIN".equalsIgnoreCase(user.getRole())) {
            stats.setTotalStudents(studentRepository.count());
            stats.setTotalCourses(courseRepository.count());
            stats.setTotalEnrollments(enrollmentRepository.count());
            stats.setTotalAnnouncements(announcementRepository.count());
            stats.setPendingFees(feeRepository.findAll().stream()
                    .filter(f -> f.getStatus().name().equals("PENDING")).count());
        } else {
            var student = studentService.getStudentByUserId(user.getId());
            Long studentId = student.getId();

            stats.setCgpa(student.getCgpa());
            stats.setEnrolledCourses(enrollmentRepository.findByStudentId(studentId).stream()
                    .filter(e -> e.getStatus().name().equals("ACTIVE")).count());
            stats.setPendingFeeAmount(feeService.getPendingFeeTotal(studentId));

            var summary = attendanceService.getAttendanceSummary(studentId);
            double avgAttendance = summary.stream()
                    .mapToDouble(a -> a.getAttendancePercentage() != null ? a.getAttendancePercentage() : 0)
                    .average().orElse(0);
            stats.setOverallAttendance(Math.round(avgAttendance * 10.0) / 10.0);
        }

        return ResponseEntity.ok(ApiResponse.success(stats));
    }
}
