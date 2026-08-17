package com.studentportal.service;

import com.studentportal.dto.*;
import com.studentportal.entity.*;
import com.studentportal.repository.*;
import com.studentportal.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.*;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;
    private final UserDetailsService userDetailsService;

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword()));
        UserDetails userDetails = userDetailsService.loadUserByUsername(request.getEmail());
        String token = tokenProvider.generateToken(userDetails);
        User user = userRepository.findByEmail(request.getEmail()).orElseThrow();
        Long studentId = null;
        if (user.getRole() == Role.STUDENT) {
            studentId = studentRepository.findByUserId(user.getId()).map(Student::getId).orElse(null);
        }
        return buildResponse(token, user, studentId);
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email already registered");
        }
        User user = User.builder()
                .name(request.getName()).email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(request.getRole() != null ? request.getRole() : Role.STUDENT)
                .phone(request.getPhone()).address(request.getAddress()).build();
        user = userRepository.save(user);

        Long studentId = null;
        if (user.getRole() == Role.STUDENT) {
            Student student = Student.builder()
                    .user(user)
                    .rollNumber(request.getRollNumber() != null ? request.getRollNumber() : "ROLL" + user.getId())
                    .department(request.getDepartment() != null ? request.getDepartment() : "General")
                    .year(request.getYear() != null ? request.getYear() : 1)
                    .semester(request.getSemester() != null ? request.getSemester() : 1)
                    .gender(request.getGender())
                    .dateOfBirth(request.getDateOfBirth() != null ? LocalDate.parse(request.getDateOfBirth()) : null)
                    .build();
            studentId = studentRepository.save(student).getId();
        }
        UserDetails ud = userDetailsService.loadUserByUsername(user.getEmail());
        return buildResponse(tokenProvider.generateToken(ud), user, studentId);
    }

    private AuthResponse buildResponse(String token, User user, Long studentId) {
        return AuthResponse.builder()
                .token(token).type("Bearer")
                .userId(user.getId()).name(user.getName())
                .email(user.getEmail()).role(user.getRole().name())
                .studentId(studentId).build();
    }
}
