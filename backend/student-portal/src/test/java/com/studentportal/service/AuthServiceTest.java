package com.studentportal.service;

import com.studentportal.dto.AuthResponse;
import com.studentportal.dto.LoginRequest;
import com.studentportal.dto.RegisterRequest;
import com.studentportal.entity.Role;
import com.studentportal.entity.Student;
import com.studentportal.entity.User;
import com.studentportal.repository.StudentRepository;
import com.studentportal.repository.UserRepository;
import com.studentportal.security.JwtTokenProvider;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Collections;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("AuthService Unit Tests")
class AuthServiceTest {

    @Mock AuthenticationManager authenticationManager;
    @Mock UserRepository userRepository;
    @Mock StudentRepository studentRepository;
    @Mock PasswordEncoder passwordEncoder;
    @Mock JwtTokenProvider tokenProvider;
    @Mock UserDetailsService userDetailsService;

    @InjectMocks AuthService authService;

    private User testUser;
    private UserDetails testUserDetails;

    @BeforeEach
    void setUp() {
        testUser = User.builder().id(1L).name("Test User").email("test@test.com")
                .password("encoded").role(Role.STUDENT).enabled(true).build();
        testUserDetails = new org.springframework.security.core.userdetails.User(
                "test@test.com", "encoded", true, true, true, true,
                Collections.singletonList(new SimpleGrantedAuthority("ROLE_STUDENT")));
    }

    @Test
    @DisplayName("Login with valid credentials returns JWT token")
    void loginSuccess() {
        LoginRequest req = new LoginRequest();
        req.setEmail("test@test.com");
        req.setPassword("password");

        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class))).thenReturn(null);
        when(userDetailsService.loadUserByUsername("test@test.com")).thenReturn(testUserDetails);
        when(tokenProvider.generateToken(testUserDetails)).thenReturn("jwt-token");
        when(userRepository.findByEmail("test@test.com")).thenReturn(Optional.of(testUser));
        when(studentRepository.findByUserId(1L)).thenReturn(Optional.of(Student.builder().id(10L).build()));

        AuthResponse response = authService.login(req);

        assertThat(response.getToken()).isEqualTo("jwt-token");
        assertThat(response.getEmail()).isEqualTo("test@test.com");
        assertThat(response.getRole()).isEqualTo("STUDENT");
        assertThat(response.getStudentId()).isEqualTo(10L);
    }

    @Test
    @DisplayName("Register with new email creates user and returns token")
    void registerSuccess() {
        RegisterRequest req = new RegisterRequest();
        req.setName("New User"); req.setEmail("new@test.com");
        req.setPassword("password"); req.setRole(Role.STUDENT);
        req.setRollNumber("CS001"); req.setDepartment("CS");
        req.setYear(1); req.setSemester(1);

        User savedUser = User.builder().id(2L).name("New User").email("new@test.com")
                .role(Role.STUDENT).enabled(true).build();
        Student savedStudent = Student.builder().id(20L).build();

        when(userRepository.existsByEmail("new@test.com")).thenReturn(false);
        when(passwordEncoder.encode("password")).thenReturn("encoded");
        when(userRepository.save(any(User.class))).thenReturn(savedUser);
        when(studentRepository.save(any(Student.class))).thenReturn(savedStudent);
        when(userDetailsService.loadUserByUsername("new@test.com")).thenReturn(testUserDetails);
        when(tokenProvider.generateToken(testUserDetails)).thenReturn("jwt-token");

        AuthResponse response = authService.register(req);

        assertThat(response.getToken()).isNotNull();
        assertThat(response.getStudentId()).isEqualTo(20L);
        verify(userRepository, times(1)).save(any(User.class));
        verify(studentRepository, times(1)).save(any(Student.class));
    }

    @Test
    @DisplayName("Register with existing email throws exception")
    void registerDuplicateEmail() {
        RegisterRequest req = new RegisterRequest();
        req.setEmail("existing@test.com"); req.setPassword("pass"); req.setName("X");

        when(userRepository.existsByEmail("existing@test.com")).thenReturn(true);

        assertThatThrownBy(() -> authService.register(req))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("already registered");
    }
}
