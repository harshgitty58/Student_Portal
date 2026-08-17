package com.studentportal.repository;

import com.studentportal.entity.Grade;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface GradeRepository extends JpaRepository<Grade, Long> {
    List<Grade> findByStudentId(Long studentId);
    List<Grade> findByStudentIdAndSemester(Long studentId, String semester);
    List<Grade> findByCourseId(Long courseId);
    Optional<Grade> findByStudentIdAndCourseIdAndSemester(Long studentId, Long courseId, String semester);
}
