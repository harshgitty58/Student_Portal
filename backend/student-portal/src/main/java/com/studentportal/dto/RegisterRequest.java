package com.studentportal.dto;

import com.studentportal.entity.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class RegisterRequest {
    @NotBlank(message = "Name is required")
    private String name;

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 6, message = "Password must be at least 6 characters")
    private String password;

    private Role role = Role.STUDENT;
    private String phone;
    private String address;

    // Student-specific fields
    private String rollNumber;
    private String department;
    private Integer year;
    private Integer semester;
    private String gender;
    private String dateOfBirth; // ISO format: yyyy-MM-dd
}
