package com.studentportal.service;

import com.studentportal.dto.EnrollmentDto;
import com.studentportal.entity.Course;
import com.studentportal.entity.Enrollment;
import com.studentportal.entity.Student;
import com.studentportal.exception.ResourceNotFoundException;
import com.studentportal.repository.CourseRepository;
import com.studentportal.repository.EnrollmentRepository;
import com.studentportal.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EnrollmentService {

    private final EnrollmentRepository enrollmentRepository;
    private final StudentRepository studentRepository;
    private final CourseRepository courseRepository;

    @Transactional(readOnly = true)
    public List<EnrollmentDto> getStudentEnrollments(Long studentId) {
        return enrollmentRepository.findByStudentId(studentId).stream()
                .map(this::toDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<EnrollmentDto> getCourseEnrollments(Long courseId) {
        return enrollmentRepository.findByCourseId(courseId).stream()
                .map(this::toDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<EnrollmentDto> getAllEnrollments() {
        return enrollmentRepository.findAll().stream().map(this::toDto).collect(Collectors.toList());
    }

    @Transactional
    public EnrollmentDto enroll(Long studentId, Long courseId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student", "id", studentId));
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course", "id", courseId));

        if (enrollmentRepository.existsByStudentAndCourse(student, course))
            throw new IllegalArgumentException("Already enrolled in this course");

        long enrolled = enrollmentRepository.countActiveByCourseId(courseId);
        if (enrolled >= course.getMaxStudents())
            throw new IllegalArgumentException("Course is full");

        Enrollment e = Enrollment.builder().student(student).course(course).build();
        return toDto(enrollmentRepository.save(e));
    }

    @Transactional
    public void dropCourse(Long enrollmentId) {
        Enrollment e = enrollmentRepository.findById(enrollmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Enrollment", "id", enrollmentId));
        e.setStatus(Enrollment.EnrollmentStatus.DROPPED);
        enrollmentRepository.save(e);
    }

    public EnrollmentDto toDto(Enrollment e) {
        return EnrollmentDto.builder()
                .id(e.getId())
                .studentId(e.getStudent().getId())
                .studentName(e.getStudent().getUser().getName())
                .rollNumber(e.getStudent().getRollNumber())
                .courseId(e.getCourse().getId())
                .courseName(e.getCourse().getName())
                .courseCode(e.getCourse().getCode())
                .status(e.getStatus().name())
                .enrolledAt(e.getEnrolledAt()).build();
    }
}
