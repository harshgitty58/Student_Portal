import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { useLocation } from 'react-router-dom';

const pageTitles = {
  '/student': 'Dashboard', '/student/profile': 'My Profile', '/student/courses': 'Courses',
  '/student/grades': 'Grades & Results', '/student/attendance': 'Attendance',
  '/student/assignments': 'Assignments', '/student/timetable': 'Timetable',
  '/student/fees': 'Fee Management', '/student/announcements': 'Announcements',
  '/admin': 'Admin Dashboard', '/admin/students': 'Students',
  '/admin/courses': 'Courses', '/admin/grades': 'Grade Management',
  '/admin/attendance': 'Attendance', '/admin/assignments': 'Assignments',
  '/admin/timetable': 'Timetable', '/admin/fees': 'Fee Management',
  '/admin/announcements': 'Announcements',
};

export default function Layout() {
  const { pathname } = useLocation();
  const title = pageTitles[pathname] || 'Student Portal';

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title={title} />
        <main className="flex-1 p-6 overflow-auto animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
