package com.studentportal.dto;

import lombok.Data;

@Data
public class UpdateStudentRequest {
    private String department;
    private Integer year;
    private Integer semester;
    private String gender;
    private String dateOfBirth;
    private Double cgpa;
}
