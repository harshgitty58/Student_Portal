package com.studentportal.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CourseDto {
    private Long id;
    private String code;
    private String name;
    private Integer credits;
    private String department;
    private String instructor;
    private String description;
    private Integer maxStudents;
    private String semester;
    private Long enrolledCount;
    private boolean enrolled; // true if current student is enrolled
}
