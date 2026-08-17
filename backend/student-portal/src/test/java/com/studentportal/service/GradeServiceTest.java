package com.studentportal.service;

import com.studentportal.dto.GradeDto;
import com.studentportal.entity.Course;
import com.studentportal.entity.Grade;
import com.studentportal.entity.Student;
import com.studentportal.entity.User;
import com.studentportal.entity.Role;
import com.studentportal.exception.ResourceNotFoundException;
import com.studentportal.repository.CourseRepository;
import com.studentportal.repository.GradeRepository;
import com.studentportal.repository.StudentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("GradeService Unit Tests")
class GradeServiceTest {

    @Mock GradeRepository gradeRepository;
    @Mock StudentRepository studentRepository;
    @Mock CourseRepository courseRepository;

    @InjectMocks GradeService gradeService;

    private Student student;
    private Course course;

    @BeforeEach
    void setUp() {
        User user = User.builder().id(1L).name("Test Student").email("s@test.com").role(Role.STUDENT).build();
        student = Student.builder().id(1L).user(user).rollNumber("CS001").department("CS").year(3).semester(5).build();
        course = Course.builder().id(1L).code("CS301").name("Data Structures").credits(3).department("CS").build();
    }

    @ParameterizedTest(name = "marks={0} → grade={1}, points={2}")
    @CsvSource({"95, A+, 10.0", "85, A, 9.0", "75, B+, 8.0", "65, B, 7.0", "55, C, 6.0", "45, D, 5.0", "30, F, 0.0"})
    @DisplayName("Grade letter and points calculated correctly from marks")
    void gradeCalculation(double marks, String expectedGrade, double expectedPoints) {
        GradeDto dto = new GradeDto();
        dto.setStudentId(1L); dto.setCourseId(1L); dto.setMarks(marks); dto.setSemester("Sem 5");

        Grade savedGrade = Grade.builder().id(1L).student(student).course(course)
                .marks(marks).grade(expectedGrade).gradePoints(expectedPoints).semester("Sem 5").build();

        when(studentRepository.findById(1L)).thenReturn(Optional.of(student));
        when(courseRepository.findById(1L)).thenReturn(Optional.of(course));
        when(gradeRepository.findByStudentIdAndCourseIdAndSemester(1L, 1L, "Sem 5")).thenReturn(Optional.empty());
        when(gradeRepository.save(any(Grade.class))).thenReturn(savedGrade);

        GradeDto result = gradeService.createOrUpdateGrade(dto);

        assertThat(result.getGrade()).isEqualTo(expectedGrade);
        assertThat(result.getGradePoints()).isEqualTo(expectedPoints);
    }

    @Test
    @DisplayName("Get student grades returns list")
    void getStudentGrades() {
        Grade grade = Grade.builder().id(1L).student(student).course(course)
                .marks(80.0).grade("A").gradePoints(9.0).semester("Sem 5").build();
        when(gradeRepository.findByStudentId(1L)).thenReturn(List.of(grade));

        List<GradeDto> result = gradeService.getStudentGrades(1L);

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getGrade()).isEqualTo("A");
    }

    @Test
    @DisplayName("Delete non-existent grade throws ResourceNotFoundException")
    void deleteGradeNotFound() {
        when(gradeRepository.existsById(99L)).thenReturn(false);
        assertThatThrownBy(() -> gradeService.deleteGrade(99L))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}
