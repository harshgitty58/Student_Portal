package com.studentportal.repository;

import com.studentportal.entity.Course;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CourseRepository extends JpaRepository<Course, Long> {
    Optional<Course> findByCode(String code);
    List<Course> findByDepartment(String department);
    List<Course> findBySemester(String semester);
    boolean existsByCode(String code);
}
