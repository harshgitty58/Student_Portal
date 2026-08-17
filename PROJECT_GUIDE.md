# Student Management Portal — Full Architecture, Features & Technical Guide

## 1. Overview & Core Architecture

The **Student Management Portal** is a full-stack academic administration system engineered with a modern Java Spring Boot REST backend and a high-performance React (Vite) Single Page Application frontend. The platform supports role-based administration for **Administrators** and **Students**, offering end-to-end management of courses, grades, attendance tracking, weekly timetables, fee management, assignment submissions, and university-wide announcements.

### Key Architecture Components:
- **Backend**: Java 17, Spring Boot 3.x, Spring Data JPA, Hibernate, Spring Security (Role-Based Access Control), REST API Architecture.
- **Frontend**: React 18, Vite build system, TailwindCSS 3.x, Lucide Icons, Recharts data visualization library, Axios for REST API integration.
- **Database**: MySQL 8.x database with ORM mapping and automated transactional boundaries.
- **UI Aesthetics**: Translucent Glassmorphism light design system with desktop wallpaper backdrop (`bg-study.png`), crisp dark slate typography (`#0f172a`), and responsive layouts.

---

## 2. Technology Stack & Directory Structure

```
WT/Activity/
├── backend/student-portal/
│   ├── src/main/java/com/studentportal/
│   │   ├── config/             # DataInitializer, CorsConfig, SecurityConfig
│   │   ├── controller/         # REST Controllers (Auth, Student, Course, Grade, etc.)
│   │   ├── dto/                # Data Transfer Objects (Requests & Responses)
│   │   ├── model/              # JPA Entities (User, Student, Course, Grade, etc.)
│   │   ├── repository/         # Spring Data JPA Repositories
│   │   └── service/            # Business Logic Services with @Transactional boundaries
│   └── src/main/resources/
│       └── application.properties  # Database URL, Hibernate DDL, MySQL credentials
└── frontend/
    ├── src/
    │   ├── assets/             # Wallpapers (bg-study.png) and static assets
    │   ├── components/
    │   │   ├── common/         # UIComponents (StatCard, Badge, PageHeader, Modal, Forms)
    │   │   └── layout/         # Layout, Sidebar, Navbar
    │   ├── context/            # AuthContext (Authentication state management)
    │   ├── pages/
    │   │   ├── admin/          # Admin Views (Dashboard, Students, Courses, Grades, etc.)
    │   │   ├── auth/           # Auth Views (LoginPage, RegisterPage)
    │   │   └── student/        # Student Views (Dashboard, Courses, Grades, Fees, etc.)
    │   ├── services/           # Axios API modules (api.js, authService.js, etc.)
    │   ├── App.jsx             # React Router routing & Protected Route wrapper
    │   └── index.css           # Custom Glassmorphism design tokens & utility styles
    ├── tailwind.config.js
    └── vite.config.js
```

---

## 3. Database Schema & Data Models

### 1. `User` (Base Authentication Entity)
- `id` (Long, PK, Auto Increment)
- `name` (String, required)
- `email` (String, Unique, required)
- `password` (String, encrypted/hashed)
- `role` (Enum: `ROLE_ADMIN`, `ROLE_STUDENT`)

### 2. `Student` (Academic Student Profile)
- `id` (Long, PK)
- `user` (OneToOne with `User`)
- `rollNumber` (String, Unique)
- `department` (String, e.g., Computer Science, Information Technology)
- `year` (Integer, 1-4)
- `semester` (Integer, 1-8)
- `cgpa` (Double, 0.00 to 10.00)
- `phone`, `gender`, `address` (String)

### 3. `Course` (Academic Subjects)
- `id` (Long, PK)
- `code` (String, Unique, e.g., CS101, IT302)
- `name` (String)
- `department` (String)
- `credits` (Integer)
- `semester` (Integer)
- `instructor` (String)
- `description` (Text)
- `maxStudents` (Integer)

### 4. `Enrollment` (Student-Course Mapping)
- `id` (Long, PK)
- `student` (ManyToOne, Lazy)
- `course` (ManyToOne, Lazy)
- `enrollmentDate` (LocalDate)
- `status` (Enum: `ENROLLED`, `DROPPED`, `COMPLETED`)

### 5. `Grade` (Academic Marks & Grading)
- `id` (Long, PK)
- `student` (ManyToOne, Lazy)
- `course` (ManyToOne, Lazy)
- `marks` (Double, 0 to 100)
- `internalMarks`, `externalMarks` (Double)
- `grade` (Enum: `O`, `A_PLUS`, `A`, `B_PLUS`, `B`, `C`, `F`)
- `gradePoints` (Double, e.g., 10.0, 9.0)
- `semester` (Integer)

### 6. `Attendance` (Daily Class Attendance Logs)
- `id` (Long, PK)
- `student` (ManyToOne, Lazy)
- `course` (ManyToOne, Lazy)
- `date` (LocalDate)
- `status` (Enum: `PRESENT`, `ABSENT`, `EXCUSED`)

### 7. `Timetable` (Weekly Class Schedule)
- `id` (Long, PK)
- `course` (ManyToOne, Lazy)
- `dayOfWeek` (Enum: `MONDAY` through `FRIDAY`)
- `startTime`, `endTime` (LocalTime)
- `room` (String, e.g., Lab 3, Hall B)

### 8. `Fee` (Financial Records & Dues)
- `id` (Long, PK)
- `student` (ManyToOne, Lazy)
- `feeType` (Enum: `TUITION`, `HOSTEL`, `EXAM`, `LIBRARY`)
- `amount` (Double)
- `dueDate` (LocalDate)
- `status` (Enum: `PENDING`, `PAID`, `OVERDUE`)
- `paidDate` (LocalDate)

### 9. `Assignment` & `Submission` (Coursework Management)
- **Assignment**: `title`, `description`, `course`, `dueDate`, `maxMarks`.
- **Submission**: `assignment`, `student`, `submissionDate`, `fileUrl`, `marksObtained`, `status`.

### 10. `Announcement` (Portal Notices)
- `title`, `content`, `targetRole`, `pinned`, `postedBy`, `createdAt`.

---

## 4. Feature Breakdown & User Journeys

### A. Authentication & Security Layer
- **Role-Based Routing**: Dynamic routing redirects `ROLE_ADMIN` to `/admin/dashboard` and `ROLE_STUDENT` to `/student/dashboard`.
- **Quick Demo Credentials**:
  - **Admin**: `admin@portal.com` / `admin123`
  - **Student**: `harsh@portal.com` / `student123`
- **Protected Routes**: React router wrapper (`ProtectedRoute.jsx`) validates authentication state before rendering pages.

---

### B. Administrator Features (`/admin/*`)

#### 1. Admin Dashboard (`/admin/dashboard`)
- **System Overview Cards**: Real-time counter metrics for Total Students, Total Courses, Total Enrollments, Total Pending Dues, and Active Notices.
- **Enrollment Trend Chart**: Interactive Recharts Line Chart illustrating monthly student course enrollment volume.
- **Quick Action Panel**: One-click navigation to add students, courses, post notices, or manage fees.

#### 2. Student Management (`/admin/students`)
- **Student Directory Table**: Tabular view displaying Avatar, Name, Email, Roll Number badge, Department, Year/Semester, CGPA, and Phone Number.
- **Live Search**: Instant multi-attribute filtering (searches name, roll number, and department).
- **Add / Delete Student**: Full modal form to register new students into the system.

#### 3. Course Management (`/admin/courses`)
- **Course Grid View**: Glassmorphic cards detailing Course Code, Name, Department, Semester, Instructor, Credit count, and Enrollment capacity (`enrolledCount/maxStudents`).
- **Course Actions**: Add new course, Edit course details, and Delete course.

#### 4. Grade Management (`/admin/grades`)
- **Grade Records Table**: Detailed listing of student grades across internal and external evaluations.
- **Add Grade Modal**: Form to assign marks to students for specific courses with automatic letter grade calculation.

#### 5. Attendance Management (`/admin/attendance`)
- **Course & Date Filter**: Select course and target date to view student roster.
- **Batch Attendance Marking**: Instant "Mark All Present" or "Mark All Absent" shortcuts alongside individual toggle buttons.

#### 6. Timetable Management (`/admin/timetable`)
- **Weekly Schedule Grid**: 5-column day grid (Monday to Friday) showcasing class timings, course names, and assigned lecture halls/labs.
- **Add Schedule Entry**: Form to schedule course slots without conflict.

#### 7. Fee Management (`/admin/fees`)
- **Financial Metrics**: Visual tracking of Total Dues Pending (`₹`), Total Collected (`₹`), and Total Invoice Records.
- **Fee Management Table**: List of student fees with status badges (`PENDING`, `PAID`). Action button to manually mark dues as paid.

#### 8. Assignment Management (`/admin/assignments`)
- **Assignment Directory**: List of posted course assignments with max marks and due dates.
- **Submissions Modal**: View student submission links and assign marks directly.

#### 9. Announcement Management (`/admin/announcements`)
- **Notice Board**: Create and broadcast portal notices with pinning option (`Pinned`) and role targeting (`ALL`, `STUDENT`, `ADMIN`).

---

### C. Student Features (`/student/*`)

#### 1. Student Dashboard (`/student/dashboard`)
- **Personalized Header**: Dynamic greeting with student name.
- **Key Academic Metrics**: CGPA, Overall Attendance %, Enrolled Course count, and Total Dues (`₹`).
- **Subject Performance Radar Chart**: Recharts radar graph mapping marks across subjects.
- **Notice Feed**: Scrollable widget displaying pinned and recent campus notices.

#### 2. Course Catalog & Enrollment (`/student/courses`)
- **Tabs**: Filter between "All Courses" and "Enrolled Courses".
- **Self-Service Action**: One-click "Enroll" or "Drop Course" buttons with dynamic capacity tracking.

#### 3. Grades & Report Card (`/student/grades`)
- **CGPA Hero Card**: Prominent CGPA score display alongside total credits and best subject score.
- **Marks Overview Bar Chart**: Recharts Bar Chart showing performance across registered subjects.
- **Transcript Table**: Complete grade breakdown including internal marks, external marks, letter grade, and grade points.

#### 4. Attendance Tracker (`/student/attendance`)
- **Attendance Percentage Dial**: Radial SVG gauge showing overall attendance percentage against the mandatory 75% threshold.
- **Course-Wise Progress Bars**: Per-course attendance bars with calculation of additional classes needed to reach 75%.

#### 5. Weekly Timetable (`/student/timetable`)
- **Interactive Daily Schedule**: Displays weekday schedule highlighting "Today" with course codes, timings, and lecture rooms.

#### 6. Fee Payment Portal (`/student/fees`)
- **Financial Summary**: Pending vs. Paid breakdown.
- **Online Payment Modal**: Interface to pay pending tuition, exam, or hostel fees.

#### 7. Assignments & Homework (`/student/assignments`)
- **Assignment Cards**: Status badges (`PENDING`, `SUBMITTED`, `OVERDUE`) and due date warnings.
- **Submission Modal**: Form to attach project links/URLs and submission notes.

#### 8. Announcements (`/student/announcements`)
- **Dedicated Notice Stream**: Full feed of campus announcements with author names and posting timestamps.

#### 9. Profile & Settings (`/student/profile`)
- **Student ID Card**: Personal avatar, roll number, department, year, semester, and contact information.

---

## 5. Frontend & UI Design System

### Translucent Glassmorphism Theme
- **Backdrop Wallpaper**: High-resolution study desk image (`src/assets/bg-study.png`) set as fixed cover background.
- **Glass Utility Classes (`index.css`)**:
  - `.glass`: Semi-transparent white card fill (`rgba(255, 255, 255, 0.60)`), `12px` backdrop blur, subtle white border, and soft shadow.
  - `.glass-dark`: Header & Navbar backdrop fill (`rgba(255, 255, 255, 0.75)`), `14px` blur.
- **Typography & Accessibility**: Deep slate text tokens (`text-slate-900`, `text-slate-800`, `text-slate-700`) paired with bold weights to guarantee high contrast readability over translucent glass elements.
- **Form Inputs**: `.input-field` styled with `bg-white/90`, `border-slate-300`, `text-slate-900`, and `placeholder-slate-500` with left icon padding (`!pl-9`).

---

## 6. Backend Integration & Data Seeding

### Transactional Service Layer
To prevent Hibernate `LazyInitializationException` errors when mapping lazy `@ManyToOne` entity proxies (e.g., Student, Course) into DTO response objects, all service methods in the backend are wrapped with Spring's `@Transactional(readOnly = true)`.

### Data Initializer (`DataInitializer.java`)
On startup, the system checks database state and automatically seeds rich, interconnected sample data:
- **Users & Profiles**: 1 Admin user, 5 Student accounts with full profiles and roll numbers.
- **Courses**: 10 Diverse courses (Data Structures, Database Management, Web Technologies, Operating Systems, AI, Machine Learning, etc.).
- **Enrollments & Grades**: 14+ Realistic grade records across internal/external components.
- **Attendance Records**: 15+ Days of historical attendance data per student/course.
- **Timetable**: Weekly scheduled slots across multiple lecture halls.
- **Fees**: Tuition, Hostel, and Exam fee items with mixed PENDING and PAID statuses.
- **Assignments & Announcements**: Course assignments with student submissions and pinned notices.

---

## 7. Running & Testing the Project

### Prerequisites
- Java 17 Development Kit (JDK)
- Apache Maven 3.x
- Node.js (v18+) & npm
- MySQL Server running on `localhost:3306` with user `root` / `vit@123$` (database `student_portal`).

### Step-by-Step Execution

#### 1. Backend Server
```bash
cd backend/student-portal
mvn spring-boot:run
```
*Backend runs on `http://localhost:8080`.*

#### 2. Frontend SPA Application
```bash
cd frontend
npm install
npm run dev
```
*Frontend runs on `http://localhost:5173`.*

#### 3. Verification & Build Validation
```bash
# Verify Frontend Production Build
cd frontend
npm run build
```
