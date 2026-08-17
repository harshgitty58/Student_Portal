package com.studentportal.repository;

import com.studentportal.entity.Timetable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface TimetableRepository extends JpaRepository<Timetable, Long> {
    List<Timetable> findByCourseId(Long courseId);
    List<Timetable> findByDepartmentAndSemester(String department, String semester);
    List<Timetable> findAllByOrderByDayOfWeekAscStartTimeAsc();

    @Query("SELECT t FROM Timetable t WHERE t.course.id IN :courseIds ORDER BY t.dayOfWeek, t.startTime")
    List<Timetable> findByCourseIdIn(@Param("courseIds") List<Long> courseIds);
}
