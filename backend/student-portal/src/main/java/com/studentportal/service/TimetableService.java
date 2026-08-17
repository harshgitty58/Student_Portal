package com.studentportal.service;

import com.studentportal.dto.TimetableDto;
import com.studentportal.entity.Course;
import com.studentportal.entity.Enrollment;
import com.studentportal.entity.Timetable;
import com.studentportal.exception.ResourceNotFoundException;
import com.studentportal.repository.CourseRepository;
import com.studentportal.repository.EnrollmentRepository;
import com.studentportal.repository.TimetableRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TimetableService {

    private final TimetableRepository timetableRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;

    @Transactional(readOnly = true)
    public List<TimetableDto> getStudentTimetable(Long studentId) {
        List<Long> courseIds = enrollmentRepository.findByStudentId(studentId).stream()
                .filter(e -> e.getStatus() == Enrollment.EnrollmentStatus.ACTIVE)
                .map(e -> e.getCourse().getId()).collect(Collectors.toList());
        return timetableRepository.findByCourseIdIn(courseIds).stream()
                .map(this::toDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<TimetableDto> getAllTimetable() {
        return timetableRepository.findAllByOrderByDayOfWeekAscStartTimeAsc().stream()
                .map(this::toDto).collect(Collectors.toList());
    }

    @Transactional
    public TimetableDto createEntry(TimetableDto dto) {
        Course course = courseRepository.findById(dto.getCourseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course", "id", dto.getCourseId()));
        Timetable t = Timetable.builder()
                .course(course).dayOfWeek(dto.getDayOfWeek())
                .startTime(dto.getStartTime()).endTime(dto.getEndTime())
                .room(dto.getRoom()).department(dto.getDepartment())
                .semester(dto.getSemester()).build();
        return toDto(timetableRepository.save(t));
    }

    @Transactional
    public TimetableDto updateEntry(Long id, TimetableDto dto) {
        Timetable t = timetableRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Timetable entry", "id", id));
        if (dto.getDayOfWeek() != null) t.setDayOfWeek(dto.getDayOfWeek());
        if (dto.getStartTime() != null) t.setStartTime(dto.getStartTime());
        if (dto.getEndTime() != null) t.setEndTime(dto.getEndTime());
        if (dto.getRoom() != null) t.setRoom(dto.getRoom());
        if (dto.getDepartment() != null) t.setDepartment(dto.getDepartment());
        if (dto.getSemester() != null) t.setSemester(dto.getSemester());
        return toDto(timetableRepository.save(t));
    }

    @Transactional
    public void deleteEntry(Long id) {
        if (!timetableRepository.existsById(id)) throw new ResourceNotFoundException("Timetable entry", "id", id);
        timetableRepository.deleteById(id);
    }

    public TimetableDto toDto(Timetable t) {
        return TimetableDto.builder()
                .id(t.getId()).courseId(t.getCourse().getId())
                .courseName(t.getCourse().getName()).courseCode(t.getCourse().getCode())
                .instructor(t.getCourse().getInstructor())
                .dayOfWeek(t.getDayOfWeek()).startTime(t.getStartTime()).endTime(t.getEndTime())
                .room(t.getRoom()).department(t.getDepartment()).semester(t.getSemester()).build();
    }
}
