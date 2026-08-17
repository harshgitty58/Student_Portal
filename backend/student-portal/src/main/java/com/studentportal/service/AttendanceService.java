package com.studentportal.service;

import com.studentportal.dto.AttendanceDto;
import com.studentportal.entity.Attendance;
import com.studentportal.entity.Course;
import com.studentportal.entity.Student;
import com.studentportal.exception.ResourceNotFoundException;
import com.studentportal.repository.AttendanceRepository;
import com.studentportal.repository.CourseRepository;
import com.studentportal.repository.EnrollmentRepository;
import com.studentportal.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final StudentRepository studentRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;

    @Transactional(readOnly = true)
    public List<AttendanceDto> getStudentAttendance(Long studentId) {
        return attendanceRepository.findByStudentId(studentId).stream()
                .map(a -> toDto(a, null, null)).collect(Collectors.toList());
    }

    /** Returns one AttendanceDto per enrolled course with percentage stats */
    @Transactional(readOnly = true)
    public List<AttendanceDto> getAttendanceSummary(Long studentId) {
        return enrollmentRepository.findByStudentId(studentId).stream()
                .filter(e -> e.getStatus().name().equals("ACTIVE"))
                .map(e -> {
                    Long courseId = e.getCourse().getId();
                    long present = attendanceRepository.countPresentByStudentAndCourse(studentId, courseId);
                    long total = attendanceRepository.countTotalByStudentAndCourse(studentId, courseId);
                    double pct = total > 0 ? (present * 100.0 / total) : 0.0;
                    return AttendanceDto.builder()
                            .courseId(courseId)
                            .courseName(e.getCourse().getName())
                            .presentCount(present).totalCount(total)
                            .attendancePercentage(Math.round(pct * 10.0) / 10.0).build();
                }).collect(Collectors.toList());
    }

    @Transactional
    public AttendanceDto markAttendance(AttendanceDto dto) {
        Student student = studentRepository.findById(dto.getStudentId())
                .orElseThrow(() -> new ResourceNotFoundException("Student", "id", dto.getStudentId()));
        Course course = courseRepository.findById(dto.getCourseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course", "id", dto.getCourseId()));

        Attendance a = Attendance.builder()
                .student(student).course(course)
                .date(dto.getDate() != null ? dto.getDate() : LocalDate.now())
                .status(Attendance.AttendanceStatus.valueOf(dto.getStatus()))
                .build();
        return toDto(attendanceRepository.save(a), null, null);
    }

    @Transactional
    public AttendanceDto updateAttendance(Long id, String status) {
        Attendance a = attendanceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Attendance", "id", id));
        a.setStatus(Attendance.AttendanceStatus.valueOf(status));
        return toDto(attendanceRepository.save(a), null, null);
    }

    public AttendanceDto toDto(Attendance a, Long present, Long total) {
        return AttendanceDto.builder()
                .id(a.getId())
                .studentId(a.getStudent().getId())
                .studentName(a.getStudent().getUser().getName())
                .rollNumber(a.getStudent().getRollNumber())
                .courseId(a.getCourse().getId())
                .courseName(a.getCourse().getName())
                .date(a.getDate()).status(a.getStatus().name())
                .presentCount(present).totalCount(total).build();
    }
}
