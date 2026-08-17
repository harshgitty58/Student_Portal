# Student Portal — README

## 🚀 Project Structure

```
Activity/
├── backend/student-portal/          # Spring Boot REST API
│   └── src/main/java/com/studentportal/
│       ├── entity/                  # JPA entities (11 entities)
│       ├── repository/              # Spring Data JPA repositories
│       ├── dto/                     # Request/Response DTOs
│       ├── service/                 # Business logic (11 services)
│       ├── controller/              # REST controllers (12 controllers)
│       ├── security/                # JWT auth (Filter, Provider, UserDetails)
│       ├── config/                  # SecurityConfig, DataInitializer
│       └── exception/               # GlobalExceptionHandler
├── frontend/                        # React + Vite + Tailwind CSS
│   └── src/
│       ├── api/                     # Axios API functions
│       ├── context/                 # AuthContext (JWT + role state)
│       ├── router/                  # ProtectedRoute
│       ├── components/layout/       # Sidebar, Navbar, Layout
│       ├── components/common/       # UIComponents (StatCard, Badge, Modal...)
│       ├── pages/auth/              # Login, Register
│       ├── pages/student/           # 9 student pages
│       └── pages/admin/             # 9 admin pages
├── monitoring/
│   ├── prometheus.yml               # Prometheus scrape config
│   └── docker-compose.yml           # Prometheus + Grafana stack
└── README.md
```

## 🛠️ Tech Stack

| Layer      | Technology |
|------------|-----------|
| Backend    | Java 21, Spring Boot 3.x, Spring Security (JWT), Spring Data JPA |
| Database   | MySQL 8 |
| Frontend   | React 18, Vite, Tailwind CSS 3, Recharts, Lucide React |
| Testing    | JUnit 5, Mockito, Spring Boot Test |
| Monitoring | Spring Boot Actuator, Prometheus, Grafana |
| API        | RESTful JSON API with JWT authentication |

## 🔑 Default Credentials (seeded)

| Role    | Email               | Password   |
|---------|---------------------|------------|
| Admin   | admin@portal.com    | admin123   |
| Student | harsh@portal.com    | student123 |
| Student | priya@portal.com    | student123 |

## ⚙️ Backend Setup

### 1. Configure MySQL
Create the database:
```sql
CREATE DATABASE student_portal;
```

Update `backend/student-portal/src/main/resources/application.properties`:
```properties
spring.datasource.username=your_username
spring.datasource.password=your_password
```

### 2. Run the Backend
```bash
cd backend/student-portal
mvn spring-boot:run
```
API runs at **http://localhost:8080**

### 3. Run Tests
```bash
mvn test
```

## 🖥️ Frontend Setup

```bash
cd frontend
npm run dev
```
App runs at **http://localhost:5173**

## 📊 Monitoring Setup

### Prometheus + Grafana (Docker)
```bash
cd monitoring
docker-compose up -d
```
- Prometheus: **http://localhost:9090**
- Grafana: **http://localhost:3000** (admin/admin)

### Actuator Endpoints
- Health: `GET /actuator/health`
- Metrics: `GET /actuator/metrics`
- Prometheus: `GET /actuator/prometheus`

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/login | JWT login |
| POST | /api/auth/register | User registration |
| GET | /api/dashboard | Role-aware stats |
| GET/PUT | /api/users/me | Current user profile |
| GET | /api/students | All students (admin) |
| GET | /api/students/me | Own student profile |
| GET/POST/PUT/DELETE | /api/courses | Course CRUD |
| GET | /api/enrollments/my | My enrollments |
| POST | /api/enrollments | Enroll in course |
| GET | /api/grades/my | My grades |
| GET | /api/attendance/my/summary | Attendance % per course |
| GET | /api/assignments/my | My assignments |
| POST | /api/assignments/{id}/submit | Submit assignment |
| GET | /api/fees/my | My fees |
| PUT | /api/fees/{id}/pay | Pay a fee |
| GET | /api/timetable/my | My timetable |
| GET | /api/announcements | Announcements |

## ✨ Features

- 🔐 JWT Authentication (login, register, role-based access)
- 👤 Student Profile management
- 📚 Course enrollment/drop with capacity check
- 📊 Grades with auto letter grade & CGPA calculation
- 📅 Attendance tracking with per-course percentage
- 📢 Pinnable announcements with role targeting
- 📝 Assignments with submission & grading
- 💰 Fee management with online payment simulation
- 🕐 Weekly timetable view
- 📈 Dashboard with charts (Recharts)
- 🌙 Dark glassmorphism UI design
- 🔔 Toast notifications
