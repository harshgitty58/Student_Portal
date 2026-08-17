import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from '../router/ProtectedRoute';
import Layout from '../components/layout/Layout';

// Auth
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';

// Student pages
import StudentDashboard from '../pages/student/StudentDashboard';
import StudentProfile from '../pages/student/StudentProfile';
import StudentCourses from '../pages/student/StudentCourses';
import StudentGrades from '../pages/student/StudentGrades';
import StudentAttendance from '../pages/student/StudentAttendance';
import StudentAssignments from '../pages/student/StudentAssignments';
import StudentTimetable from '../pages/student/StudentTimetable';
import StudentFees from '../pages/student/StudentFees';
import StudentAnnouncements from '../pages/student/StudentAnnouncements';

// Admin pages
import AdminDashboard from '../pages/admin/AdminDashboard';
import AdminStudents from '../pages/admin/AdminStudents';
import AdminCourses from '../pages/admin/AdminCourses';
import AdminGrades from '../pages/admin/AdminGrades';
import AdminAttendance from '../pages/admin/AdminAttendance';
import AdminAssignments from '../pages/admin/AdminAssignments';
import AdminTimetable from '../pages/admin/AdminTimetable';
import AdminFees from '../pages/admin/AdminFees';
import AdminAnnouncements from '../pages/admin/AdminAnnouncements';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login"    element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Student Routes */}
      <Route element={<ProtectedRoute allowedRoles={['STUDENT']} />}>
        <Route element={<AppLayout />}>
          <Route path="/student"               element={<StudentDashboard />} />
          <Route path="/student/profile"       element={<StudentProfile />} />
          <Route path="/student/courses"       element={<StudentCourses />} />
          <Route path="/student/grades"        element={<StudentGrades />} />
          <Route path="/student/attendance"    element={<StudentAttendance />} />
          <Route path="/student/assignments"   element={<StudentAssignments />} />
          <Route path="/student/timetable"     element={<StudentTimetable />} />
          <Route path="/student/fees"          element={<StudentFees />} />
          <Route path="/student/announcements" element={<StudentAnnouncements />} />
        </Route>
      </Route>

      {/* Admin Routes */}
      <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
        <Route element={<AppLayout />}>
          <Route path="/admin"                element={<AdminDashboard />} />
          <Route path="/admin/students"       element={<AdminStudents />} />
          <Route path="/admin/courses"        element={<AdminCourses />} />
          <Route path="/admin/grades"         element={<AdminGrades />} />
          <Route path="/admin/attendance"     element={<AdminAttendance />} />
          <Route path="/admin/assignments"    element={<AdminAssignments />} />
          <Route path="/admin/timetable"      element={<AdminTimetable />} />
          <Route path="/admin/fees"           element={<AdminFees />} />
          <Route path="/admin/announcements"  element={<AdminAnnouncements />} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

function AppLayout() {
  const { Outlet } = require('react-router-dom');
  return (
    <div className="flex min-h-screen bg-dark-900">
      <Layout />
    </div>
  );
}
