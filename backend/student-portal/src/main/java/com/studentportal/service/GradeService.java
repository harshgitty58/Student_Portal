package com.studentportal.service;

import com.studentportal.dto.GradeDto;
import com.studentportal.entity.Course;
import com.studentportal.entity.Grade;
import com.studentportal.entity.Student;
import com.studentportal.exception.ResourceNotFoundException;
import com.studentportal.repository.CourseRepository;
import com.studentportal.repository.GradeRepository;
import com.studentportal.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class GradeService {

    private final GradeRepository gradeRepository;
    private final StudentRepository studentRepository;
    private final CourseRepository courseRepository;

    @Transactional(readOnly = true)
    public List<GradeDto> getStudentGrades(Long studentId) {
        return gradeRepository.findByStudentId(studentId).stream()
                .map(this::toDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<GradeDto> getStudentGradesBySemester(Long studentId, String semester) {
        return gradeRepository.findByStudentIdAndSemester(studentId, semester).stream()
                .map(this::toDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<GradeDto> getCourseGrades(Long courseId) {
        return gradeRepository.findByCourseId(courseId).stream()
                .map(this::toDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<GradeDto> getAllGrades() {
        return gradeRepository.findAll().stream().map(this::toDto).collect(Collectors.toList());
    }

    @Transactional
    public GradeDto createOrUpdateGrade(GradeDto dto) {
        Student student = studentRepository.findById(dto.getStudentId())
                .orElseThrow(() -> new ResourceNotFoundException("Student", "id", dto.getStudentId()));
        Course course = courseRepository.findById(dto.getCourseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course", "id", dto.getCourseId()));

        Grade grade = gradeRepository
                .findByStudentIdAndCourseIdAndSemester(dto.getStudentId(), dto.getCourseId(), dto.getSemester())
                .orElse(new Grade());

        grade.setStudent(student);
        grade.setCourse(course);
        grade.setMarks(dto.getMarks());
        grade.setSemester(dto.getSemester());
        grade.setInternalMarks(dto.getInternalMarks());
        grade.setExternalMarks(dto.getExternalMarks());
        String letterGrade = calculateGrade(dto.getMarks());
        grade.setGrade(letterGrade);
        grade.setGradePoints(calculatePoints(letterGrade));

        return toDto(gradeRepository.save(grade));
    }

    @Transactional
    public void deleteGrade(Long id) {
        if (!gradeRepository.existsById(id)) throw new ResourceNotFoundException("Grade", "id", id);
        gradeRepository.deleteById(id);
    }

    private String calculateGrade(double marks) {
        if (marks >= 90) return "A+";
        else if (marks >= 80) return "A";
        else if (marks >= 70) return "B+";
        else if (marks >= 60) return "B";
        else if (marks >= 50) return "C";
        else if (marks >= 40) return "D";
        else return "F";
    }

    private double calculatePoints(String grade) {
        return switch (grade) {
            case "A+" -> 10.0;
            case "A"  -> 9.0;
            case "B+" -> 8.0;
            case "B"  -> 7.0;
            case "C"  -> 6.0;
            case "D"  -> 5.0;
            default   -> 0.0;
        };
    }

    public GradeDto toDto(Grade g) {
        return GradeDto.builder()
                .id(g.getId())
                .studentId(g.getStudent().getId())
                .studentName(g.getStudent().getUser().getName())
                .rollNumber(g.getStudent().getRollNumber())
                .courseId(g.getCourse().getId())
                .courseName(g.getCourse().getName())
                .courseCode(g.getCourse().getCode())
                .credits(g.getCourse().getCredits())
                .marks(g.getMarks()).grade(g.getGrade())
                .gradePoints(g.getGradePoints()).semester(g.getSemester())
                .internalMarks(g.getInternalMarks()).externalMarks(g.getExternalMarks()).build();
    }
}
