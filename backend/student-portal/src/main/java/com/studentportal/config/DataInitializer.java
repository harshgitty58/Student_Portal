package com.studentportal.config;

import com.studentportal.entity.*;
import com.studentportal.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final GradeRepository gradeRepository;
    private final AttendanceRepository attendanceRepository;
    private final AnnouncementRepository announcementRepository;
    private final FeeRepository feeRepository;
    private final TimetableRepository timetableRepository;
    private final AssignmentRepository assignmentRepository;
    private final SubmissionRepository submissionRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) {
            log.info("Data already seeded — skipping initialization.");
            return;
        }
        log.info("Seeding database...");

        // ─── Admin ──────────────────────────────────────────
        User admin = userRepository.save(User.builder()
                .name("Admin User").email("admin@portal.com")
                .password(passwordEncoder.encode("admin123"))
                .role(Role.ADMIN).phone("9000000000").build());

        // ─── Students ────────────────────────────────────────
        String[][] studentData = {
                {"Harsh Sharma", "harsh@portal.com", "CS2021001", "Computer Science", "3", "5", "8.75"},
                {"Priya Patel",  "priya@portal.com", "CS2021002", "Computer Science", "3", "5", "9.10"},
                {"Rahul Verma",  "rahul@portal.com", "IT2021001", "Information Technology", "3", "5", "8.20"},
                {"Sneha Gupta",  "sneha@portal.com", "EC2021001", "Electronics", "2", "3", "7.95"},
                {"Arjun Singh",  "arjun@portal.com", "ME2021001", "Mechanical Engineering", "1", "1", "8.40"},
        };

        User[] studentUsers = new User[studentData.length];
        Student[] students = new Student[studentData.length];
        for (int i = 0; i < studentData.length; i++) {
            String[] d = studentData[i];
            studentUsers[i] = userRepository.save(User.builder()
                    .name(d[0]).email(d[1])
                    .password(passwordEncoder.encode("student123"))
                    .role(Role.STUDENT)
                    .phone("987654321" + i)
                    .address("VIT Campus Hostel " + (i + 1) + ", Pune")
                    .build());
            students[i] = studentRepository.save(Student.builder()
                    .user(studentUsers[i]).rollNumber(d[2]).department(d[3])
                    .year(Integer.parseInt(d[4])).semester(Integer.parseInt(d[5]))
                    .gender(i % 2 == 0 ? "Male" : "Female")
                    .dateOfBirth(LocalDate.of(2002, (i + 1) * 2, 10))
                    .cgpa(Double.parseDouble(d[6])).build());
        }

        // ─── Courses ─────────────────────────────────────────
        String[][] courseData = {
                {"CS301", "Data Structures & Algorithms", "4", "Computer Science", "Dr. Mehta", "Sem 5"},
                {"CS302", "Operating Systems", "3", "Computer Science", "Dr. Sharma", "Sem 5"},
                {"CS303", "Database Management Systems", "4", "Computer Science", "Dr. Joshi", "Sem 5"},
                {"CS304", "Computer Networks", "3", "Computer Science", "Dr. Kapoor", "Sem 5"},
                {"IT301", "Web Technologies", "4", "Information Technology", "Dr. Rao", "Sem 5"},
                {"IT302", "Cloud Computing & DevOps", "3", "Information Technology", "Dr. Singh", "Sem 5"},
                {"EC301", "Digital Signal Processing", "4", "Electronics", "Dr. Kumar", "Sem 3"},
                {"ME301", "Thermodynamics & Heat Transfer", "4", "Mechanical Engineering", "Dr. Verma", "Sem 1"},
                {"CS201", "Discrete Mathematics", "3", "Computer Science", "Dr. Patel", "Sem 5"},
                {"CS401", "Machine Learning & AI", "4", "Computer Science", "Dr. Iyer", "Sem 7"},
        };

        Course[] courses = new Course[courseData.length];
        for (int i = 0; i < courseData.length; i++) {
            String[] d = courseData[i];
            courses[i] = courseRepository.save(Course.builder()
                    .code(d[0]).name(d[1]).credits(Integer.parseInt(d[2]))
                    .department(d[3]).instructor(d[4]).semester(d[5])
                    .description("Advanced core curriculum module for " + d[1] + " covering theoretical and practical concepts.")
                    .maxStudents(60).build());
        }

        // ─── Enrollments ───
        // Harsh & Priya enrolled in CS301, CS302, CS303, CS304, IT301, CS201
        int[] harshCourses = {0, 1, 2, 3, 4, 8};
        for (int cIdx : harshCourses) {
            enrollmentRepository.save(Enrollment.builder().student(students[0]).course(courses[cIdx]).build());
            enrollmentRepository.save(Enrollment.builder().student(students[1]).course(courses[cIdx]).build());
        }
        // Rahul (IT) -> IT301, IT302, CS301, CS303
        for (int cIdx : new int[]{0, 2, 4, 5}) {
            enrollmentRepository.save(Enrollment.builder().student(students[2]).course(courses[cIdx]).build());
        }
        // Sneha (EC) -> EC301, CS301
        for (int cIdx : new int[]{0, 6}) {
            enrollmentRepository.save(Enrollment.builder().student(students[3]).course(courses[cIdx]).build());
        }
        // Arjun (ME) -> ME301
        enrollmentRepository.save(Enrollment.builder().student(students[4]).course(courses[7]).build());

        // ─── Grades ───
        // Multi-semester grades for Harsh (Sem 3, Sem 4, Sem 5)
        Object[][] harshGrades = {
                {students[0], courses[0], 92.0, "A+", 10.0, "Sem 5", 36.8, 55.2},
                {students[0], courses[1], 84.0, "A",  9.0,  "Sem 5", 33.6, 50.4},
                {students[0], courses[2], 88.0, "A",  9.0,  "Sem 5", 35.2, 52.8},
                {students[0], courses[3], 76.0, "B+", 8.0,  "Sem 5", 30.4, 45.6},
                {students[0], courses[4], 95.0, "A+", 10.0, "Sem 5", 38.0, 57.0},
                {students[0], courses[8], 81.0, "A",  9.0,  "Sem 5", 32.4, 48.6},
                // Priya grades
                {students[1], courses[0], 96.0, "A+", 10.0, "Sem 5", 38.4, 57.6},
                {students[1], courses[1], 89.0, "A",  9.0,  "Sem 5", 35.6, 53.4},
                {students[1], courses[2], 91.0, "A+", 10.0, "Sem 5", 36.4, 54.6},
                {students[1], courses[3], 85.0, "A",  9.0,  "Sem 5", 34.0, 51.0},
                {students[1], courses[4], 94.0, "A+", 10.0, "Sem 5", 37.6, 56.4},
                // Rahul grades
                {students[2], courses[0], 78.0, "B+", 8.0,  "Sem 5", 31.2, 46.8},
                {students[2], courses[4], 88.0, "A",  9.0,  "Sem 5", 35.2, 52.8},
                {students[2], courses[5], 82.0, "A",  9.0,  "Sem 5", 32.8, 49.2},
        };

        for (Object[] g : harshGrades) {
            gradeRepository.save(Grade.builder()
                    .student((Student) g[0])
                    .course((Course) g[1])
                    .marks((Double) g[2])
                    .grade((String) g[3])
                    .gradePoints((Double) g[4])
                    .semester((String) g[5])
                    .internalMarks((Double) g[6])
                    .externalMarks((Double) g[7])
                    .build());
        }

        // ─── Attendance ───
        LocalDate today = LocalDate.now();
        Attendance.AttendanceStatus[] statusPattern = {
                Attendance.AttendanceStatus.PRESENT, Attendance.AttendanceStatus.PRESENT,
                Attendance.AttendanceStatus.PRESENT, Attendance.AttendanceStatus.PRESENT,
                Attendance.AttendanceStatus.ABSENT,  Attendance.AttendanceStatus.PRESENT,
                Attendance.AttendanceStatus.PRESENT, Attendance.AttendanceStatus.LATE,
                Attendance.AttendanceStatus.PRESENT, Attendance.AttendanceStatus.PRESENT
        };

        for (Student student : new Student[]{students[0], students[1], students[2]}) {
            for (int cIdx : harshCourses) {
                for (int dayOffset = 0; dayOffset < 15; dayOffset++) {
                    attendanceRepository.save(Attendance.builder()
                            .student(student)
                            .course(courses[cIdx])
                            .date(today.minusDays(dayOffset))
                            .status(statusPattern[(dayOffset + student.getId().intValue()) % statusPattern.length])
                            .build());
                }
            }
        }

        // ─── Announcements ───
        announcementRepository.save(Announcement.builder()
                .title("📌 Welcome to Semester 5 Academic Cycle!")
                .content("Welcome back students! Comprehensive class schedules, course contents, and fee details have been updated on your dashboards.")
                .postedBy(admin).pinned(true).build());

        announcementRepository.save(Announcement.builder()
                .title("Mid-Semester Examinations Schedule Released")
                .content("Mid-semester exams will run from Sept 15 to Sept 22. Detailed timetable per course is available under the Timetable section.")
                .postedBy(admin).targetRole(Role.STUDENT).pinned(true).build());

        announcementRepository.save(Announcement.builder()
                .title("Hackathon 2026 Registration Open!")
                .content("Annual National Inter-College Hackathon registration is open until Sept 5. Outstanding projects get industry mentorship and prizes.")
                .postedBy(admin).targetRole(Role.STUDENT).pinned(false).build());

        announcementRepository.save(Announcement.builder()
                .title("Semester Tuition Fee Deadline Reminder")
                .content("Please clear all outstanding tuition and lab fee dues before August 31st to avoid automatic late charges.")
                .postedBy(admin).targetRole(Role.STUDENT).pinned(false).build());

        // ─── Fees ───
        Object[][] feeItems = {
                {students[0], "Tuition Fee", 45000.0, LocalDate.now().plusDays(15), Fee.FeeStatus.PENDING, null, null},
                {students[0], "Library & Digital Dues", 1500.0, LocalDate.now().minusDays(10), Fee.FeeStatus.PAID, "UPI", "TXN-8849201A"},
                {students[0], "Laboratory Dues", 3500.0, LocalDate.now().plusDays(25), Fee.FeeStatus.PENDING, null, null},

                {students[1], "Tuition Fee", 45000.0, LocalDate.now().minusDays(5), Fee.FeeStatus.PAID, "Net Banking", "TXN-9930192B"},
                {students[1], "Library & Digital Dues", 1500.0, LocalDate.now().minusDays(15), Fee.FeeStatus.PAID, "Credit Card", "TXN-1029384C"},
                {students[1], "Hostel & Mess Fee", 32000.0, LocalDate.now().plusDays(20), Fee.FeeStatus.PENDING, null, null},

                {students[2], "Tuition Fee", 45000.0, LocalDate.now().plusDays(10), Fee.FeeStatus.PENDING, null, null},
                {students[2], "Lab Fee", 2500.0, LocalDate.now().plusDays(10), Fee.FeeStatus.PENDING, null, null},
        };

        for (Object[] f : feeItems) {
            Fee.FeeBuilder builder = Fee.builder()
                    .student((Student) f[0])
                    .feeType((String) f[1])
                    .amount((Double) f[2])
                    .dueDate((LocalDate) f[3])
                    .status((Fee.FeeStatus) f[4]);
            if (f[5] != null) {
                builder.paymentMethod((String) f[5]).transactionId((String) f[6]);
            }
            feeRepository.save(builder.build());
        }

        // ─── Timetable ───
        String[][] ttData = {
                {"CS301", "MONDAY",    "09:00", "10:30", "Lab A-101"},
                {"CS302", "MONDAY",    "11:00", "12:30", "Hall B-102"},
                {"CS303", "TUESDAY",   "09:00", "10:30", "Lab C-201"},
                {"IT301", "TUESDAY",   "11:00", "13:00", "Web Dev Lab"},
                {"CS304", "WEDNESDAY", "10:00", "11:30", "Hall A-103"},
                {"CS201", "THURSDAY",  "09:00", "10:30", "Seminar Hall 1"},
                {"IT302", "THURSDAY",  "11:30", "13:00", "Cloud Lab 2"},
                {"CS301", "FRIDAY",    "10:00", "12:00", "Lab A-101"},
        };
        for (String[] tt : ttData) {
            courseRepository.findByCode(tt[0]).ifPresent(course ->
                    timetableRepository.save(Timetable.builder()
                            .course(course).dayOfWeek(tt[1])
                            .startTime(LocalTime.parse(tt[2])).endTime(LocalTime.parse(tt[3]))
                            .room(tt[4]).department(course.getDepartment()).semester(course.getSemester()).build()));
        }

        // ─── Assignments & Submissions ───
        Assignment a1 = assignmentRepository.save(Assignment.builder()
                .course(courses[0])
                .title("Implement Balanced AVL Tree & BST Benchmarks")
                .description("Write Java code to implement AVL rotation routines and benchmark search performance against standard BST.")
                .dueDate(LocalDate.now().plusDays(5))
                .maxMarks(50.0)
                .build());

        Assignment a2 = assignmentRepository.save(Assignment.builder()
                .course(courses[2])
                .title("Complex Relational Schema Design & SQL Optimization")
                .description("Design a 3NF normalized database schema for a healthcare application with complex indexing and join queries.")
                .dueDate(LocalDate.now().plusDays(2))
                .maxMarks(40.0)
                .build());

        Assignment a3 = assignmentRepository.save(Assignment.builder()
                .course(courses[4])
                .title("Full Stack Student Portal API in Spring Boot")
                .description("Develop secured RESTful APIs with JWT authentication, role-based controls, and clean database initialization.")
                .dueDate(LocalDate.now().plusDays(10))
                .maxMarks(100.0)
                .build());

        Assignment a4 = assignmentRepository.save(Assignment.builder()
                .course(courses[1])
                .title("Process Scheduling Algorithm Simulation")
                .description("Simulate FCFS, SJF, and Round Robin CPU scheduling algorithms with turnaround time reports in Java.")
                .dueDate(LocalDate.now().minusDays(2))
                .maxMarks(60.0)
                .build());

        // Submissions for Harsh & Priya
        submissionRepository.save(Submission.builder()
                .assignment(a1)
                .student(students[0])
                .fileUrl("https://github.com/harsh/avl-tree-impl")
                .notes("Implemented all 4 rotation algorithms with benchmark test suite.")
                .status(Submission.SubmissionStatus.SUBMITTED)
                .build());

        submissionRepository.save(Submission.builder()
                .assignment(a4)
                .student(students[0])
                .fileUrl("https://github.com/harsh/os-scheduler")
                .notes("Completed turnaround time calculation charts.")
                .marks(58.0)
                .status(Submission.SubmissionStatus.GRADED)
                .build());

        submissionRepository.save(Submission.builder()
                .assignment(a1)
                .student(students[1])
                .fileUrl("https://github.com/priya/dsa-avl")
                .notes("Full implementation with JUnit unit tests.")
                .marks(50.0)
                .status(Submission.SubmissionStatus.GRADED)
                .build());

        log.info("✅ Rich interconnected database seeded successfully!");
        log.info("Admin  → admin@portal.com  / admin123");
        log.info("Student → harsh@portal.com / student123");
        log.info("Student → priya@portal.com / student123");
    }
}
