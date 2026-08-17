package com.studentportal.service;

import com.studentportal.dto.CourseDto;
import com.studentportal.entity.Course;
import com.studentportal.entity.Student;
import com.studentportal.exception.ResourceNotFoundException;
import com.studentportal.repository.CourseRepository;
import com.studentportal.repository.EnrollmentRepository;
import com.studentportal.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CourseService {

    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final StudentRepository studentRepository;

    public List<CourseDto> getAllCourses(Long studentId) {
        Set<Long> enrolledIds = studentId != null
                ? enrollmentRepository.findByStudentId(studentId).stream()
                    .filter(e -> e.getStatus().name().equals("ACTIVE"))
                    .map(e -> e.getCourse().getId()).collect(Collectors.toSet())
                : Set.of();

        return courseRepository.findAll().stream()
                .map(c -> toDto(c, enrolledIds.contains(c.getId()),
                        enrollmentRepository.countActiveByCourseId(c.getId())))
                .collect(Collectors.toList());
    }

    public CourseDto getCourseById(Long id) {
        Course c = courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course", "id", id));
        return toDto(c, false, enrollmentRepository.countActiveByCourseId(id));
    }

    @Transactional
    public CourseDto createCourse(CourseDto dto) {
        if (courseRepository.existsByCode(dto.getCode()))
            throw new IllegalArgumentException("Course code already exists: " + dto.getCode());
        Course c = Course.builder()
                .code(dto.getCode()).name(dto.getName()).credits(dto.getCredits())
                .department(dto.getDepartment()).instructor(dto.getInstructor())
                .description(dto.getDescription()).maxStudents(dto.getMaxStudents() != null ? dto.getMaxStudents() : 60)
                .semester(dto.getSemester()).build();
        return toDto(courseRepository.save(c), false, 0L);
    }

    @Transactional
    public CourseDto updateCourse(Long id, CourseDto dto) {
        Course c = courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course", "id", id));
        if (dto.getName() != null) c.setName(dto.getName());
        if (dto.getCredits() != null) c.setCredits(dto.getCredits());
        if (dto.getDepartment() != null) c.setDepartment(dto.getDepartment());
        if (dto.getInstructor() != null) c.setInstructor(dto.getInstructor());
        if (dto.getDescription() != null) c.setDescription(dto.getDescription());
        if (dto.getMaxStudents() != null) c.setMaxStudents(dto.getMaxStudents());
        if (dto.getSemester() != null) c.setSemester(dto.getSemester());
        return toDto(courseRepository.save(c), false, enrollmentRepository.countActiveByCourseId(id));
    }

    @Transactional
    public void deleteCourse(Long id) {
        if (!courseRepository.existsById(id)) throw new ResourceNotFoundException("Course", "id", id);
        courseRepository.deleteById(id);
    }

    public CourseDto toDto(Course c, boolean enrolled, Long enrolledCount) {
        return CourseDto.builder()
                .id(c.getId()).code(c.getCode()).name(c.getName()).credits(c.getCredits())
                .department(c.getDepartment()).instructor(c.getInstructor())
                .description(c.getDescription()).maxStudents(c.getMaxStudents())
                .semester(c.getSemester()).enrolled(enrolled).enrolledCount(enrolledCount).build();
    }
}
