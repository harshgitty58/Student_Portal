package com.studentportal.service;

import com.studentportal.dto.AssignmentDto;
import com.studentportal.dto.SubmissionDto;
import com.studentportal.entity.*;
import com.studentportal.exception.ResourceNotFoundException;
import com.studentportal.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AssignmentService {

    private final AssignmentRepository assignmentRepository;
    private final SubmissionRepository submissionRepository;
    private final CourseRepository courseRepository;
    private final StudentRepository studentRepository;
    private final EnrollmentRepository enrollmentRepository;

    @Transactional(readOnly = true)
    public List<AssignmentDto> getStudentAssignments(Long studentId) {
        List<Long> courseIds = enrollmentRepository.findByStudentId(studentId).stream()
                .filter(e -> e.getStatus() == Enrollment.EnrollmentStatus.ACTIVE)
                .map(e -> e.getCourse().getId()).collect(Collectors.toList());
        return assignmentRepository.findByCourseIdIn(courseIds).stream()
                .map(a -> {
                    boolean submitted = submissionRepository.existsByAssignmentIdAndStudentId(a.getId(), studentId);
                    Submission sub = submitted
                            ? submissionRepository.findByAssignmentIdAndStudentId(a.getId(), studentId).orElse(null)
                            : null;
                    return toDto(a, submitted, sub);
                }).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<AssignmentDto> getAllAssignments() {
        return assignmentRepository.findAllByOrderByDueDateAsc().stream()
                .map(a -> toDto(a, false, null)).collect(Collectors.toList());
    }

    @Transactional
    public AssignmentDto createAssignment(AssignmentDto dto) {
        Course course = courseRepository.findById(dto.getCourseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course", "id", dto.getCourseId()));
        Assignment a = Assignment.builder()
                .course(course).title(dto.getTitle()).description(dto.getDescription())
                .dueDate(dto.getDueDate()).maxMarks(dto.getMaxMarks() != null ? dto.getMaxMarks() : 100.0)
                .fileUrl(dto.getFileUrl()).build();
        return toDto(assignmentRepository.save(a), false, null);
    }

    @Transactional
    public AssignmentDto updateAssignment(Long id, AssignmentDto dto) {
        Assignment a = assignmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Assignment", "id", id));
        if (dto.getTitle() != null) a.setTitle(dto.getTitle());
        if (dto.getDescription() != null) a.setDescription(dto.getDescription());
        if (dto.getDueDate() != null) a.setDueDate(dto.getDueDate());
        if (dto.getMaxMarks() != null) a.setMaxMarks(dto.getMaxMarks());
        return toDto(assignmentRepository.save(a), false, null);
    }

    @Transactional
    public void deleteAssignment(Long id) {
        if (!assignmentRepository.existsById(id)) throw new ResourceNotFoundException("Assignment", "id", id);
        assignmentRepository.deleteById(id);
    }

    @Transactional
    public SubmissionDto submitAssignment(Long assignmentId, Long studentId, String fileUrl, String notes) {
        Assignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Assignment", "id", assignmentId));
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student", "id", studentId));

        if (submissionRepository.existsByAssignmentIdAndStudentId(assignmentId, studentId))
            throw new IllegalArgumentException("Already submitted");

        boolean late = LocalDate.now().isAfter(assignment.getDueDate());
        Submission sub = Submission.builder()
                .assignment(assignment).student(student)
                .fileUrl(fileUrl).notes(notes)
                .status(late ? Submission.SubmissionStatus.LATE : Submission.SubmissionStatus.SUBMITTED)
                .build();
        return toSubmissionDto(submissionRepository.save(sub));
    }

    @Transactional
    public SubmissionDto gradeSubmission(Long submissionId, Double marks) {
        Submission sub = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new ResourceNotFoundException("Submission", "id", submissionId));
        sub.setMarks(marks);
        sub.setStatus(Submission.SubmissionStatus.GRADED);
        return toSubmissionDto(submissionRepository.save(sub));
    }

    public List<SubmissionDto> getSubmissionsByAssignment(Long assignmentId) {
        return submissionRepository.findByAssignmentId(assignmentId).stream()
                .map(this::toSubmissionDto).collect(Collectors.toList());
    }

    public AssignmentDto toDto(Assignment a, boolean submitted, Submission sub) {
        return AssignmentDto.builder()
                .id(a.getId()).courseId(a.getCourse().getId())
                .courseName(a.getCourse().getName()).courseCode(a.getCourse().getCode())
                .title(a.getTitle()).description(a.getDescription())
                .dueDate(a.getDueDate()).maxMarks(a.getMaxMarks())
                .fileUrl(a.getFileUrl()).createdAt(a.getCreatedAt())
                .submitted(submitted)
                .submittedMarks(sub != null ? sub.getMarks() : null)
                .submissionStatus(sub != null ? sub.getStatus().name() : null).build();
    }

    public SubmissionDto toSubmissionDto(Submission s) {
        return SubmissionDto.builder()
                .id(s.getId()).assignmentId(s.getAssignment().getId())
                .assignmentTitle(s.getAssignment().getTitle())
                .studentId(s.getStudent().getId())
                .studentName(s.getStudent().getUser().getName())
                .rollNumber(s.getStudent().getRollNumber())
                .fileUrl(s.getFileUrl()).notes(s.getNotes())
                .submittedAt(s.getSubmittedAt()).marks(s.getMarks())
                .maxMarks(s.getAssignment().getMaxMarks())
                .status(s.getStatus().name()).build();
    }
}
