package com.studentportal.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "grades", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"student_id", "course_id", "semester"})
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Grade {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;

    @Column(nullable = false)
    private Double marks;

    @Column(nullable = false)
    private String grade; // A+, A, B+, B, C, D, F

    @Column(name = "grade_points")
    private Double gradePoints; // 10, 9, 8, 7, 6, 5, 0

    @Column(nullable = false)
    private String semester;

    @Column(name = "internal_marks")
    private Double internalMarks;

    @Column(name = "external_marks")
    private Double externalMarks;
}
