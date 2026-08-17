package com.studentportal.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GradeDto {
    private Long id;
    private Long studentId;
    private String studentName;
    private String rollNumber;
    private Long courseId;
    private String courseName;
    private String courseCode;
    private Integer credits;
    private Double marks;
    private String grade;
    private Double gradePoints;
    private String semester;
    private Double internalMarks;
    private Double externalMarks;
}
