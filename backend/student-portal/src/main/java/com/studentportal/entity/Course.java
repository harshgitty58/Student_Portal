package com.studentportal.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "courses")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Course {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String code;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private Integer credits;

    @Column(nullable = false)
    private String department;

    private String instructor;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Builder.Default
    @Column(name = "max_students")
    private Integer maxStudents = 60;

    private String semester;
}
