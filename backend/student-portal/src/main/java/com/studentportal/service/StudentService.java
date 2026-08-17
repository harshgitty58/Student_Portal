package com.studentportal.service;

import com.studentportal.dto.StudentDto;
import com.studentportal.dto.UpdateStudentRequest;
import com.studentportal.entity.Student;
import com.studentportal.exception.ResourceNotFoundException;
import com.studentportal.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StudentService {

    private final StudentRepository studentRepository;

    @Transactional(readOnly = true)
    public StudentDto getStudentByUserId(Long userId) {
        Student s = studentRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found for user: " + userId));
        return toDto(s);
    }

    @Transactional(readOnly = true)
    public StudentDto getStudentById(Long id) {
        Student s = studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student", "id", id));
        return toDto(s);
    }

    @Transactional(readOnly = true)
    public List<StudentDto> getAllStudents() {
        return studentRepository.findAll().stream().map(this::toDto).collect(Collectors.toList());
    }

    @Transactional
    public StudentDto updateStudent(Long id, UpdateStudentRequest request) {
        Student s = studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student", "id", id));
        if (request.getDepartment() != null) s.setDepartment(request.getDepartment());
        if (request.getYear() != null) s.setYear(request.getYear());
        if (request.getSemester() != null) s.setSemester(request.getSemester());
        if (request.getGender() != null) s.setGender(request.getGender());
        if (request.getCgpa() != null) s.setCgpa(request.getCgpa());
        if (request.getDateOfBirth() != null) s.setDateOfBirth(LocalDate.parse(request.getDateOfBirth()));
        return toDto(studentRepository.save(s));
    }

    @Transactional
    public void deleteStudent(Long id) {
        if (!studentRepository.existsById(id)) throw new ResourceNotFoundException("Student", "id", id);
        studentRepository.deleteById(id);
    }

    public StudentDto toDto(Student s) {
        return StudentDto.builder()
                .id(s.getId()).userId(s.getUser().getId())
                .name(s.getUser().getName()).email(s.getUser().getEmail())
                .phone(s.getUser().getPhone()).address(s.getUser().getAddress())
                .rollNumber(s.getRollNumber()).department(s.getDepartment())
                .year(s.getYear()).semester(s.getSemester())
                .gender(s.getGender()).dateOfBirth(s.getDateOfBirth())
                .cgpa(s.getCgpa()).build();
    }
}
