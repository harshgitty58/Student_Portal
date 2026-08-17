package com.studentportal.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AssignmentDto {
    private Long id;
    private Long courseId;
    private String courseName;
    private String courseCode;
    private String title;
    private String description;
    private LocalDate dueDate;
    private Double maxMarks;
    private String fileUrl;
    private LocalDateTime createdAt;
    private boolean submitted; // true if current student submitted
    private Double submittedMarks;
    private String submissionStatus;
}
