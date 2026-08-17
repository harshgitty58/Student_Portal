package com.studentportal.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStats {
    // Admin stats
    private Long totalStudents;
    private Long totalCourses;
    private Long totalEnrollments;
    private Long pendingFees;
    private Long totalAnnouncements;

    // Student stats
    private Double cgpa;
    private Double overallAttendance;
    private Long enrolledCourses;
    private Double pendingFeeAmount;
    private Long pendingAssignments;
}
