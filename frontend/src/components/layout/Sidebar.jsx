import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, Users, BookOpen, GraduationCap, CalendarCheck,
  Megaphone, ClipboardList, Clock, CreditCard, LogOut, ChevronRight,
  School
} from 'lucide-react';

const studentNav = [
  { to: '/student',            icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/student/profile',    icon: Users,           label: 'My Profile' },
  { to: '/student/courses',    icon: BookOpen,        label: 'Courses' },
  { to: '/student/grades',     icon: GraduationCap,   label: 'Grades' },
  { to: '/student/attendance', icon: CalendarCheck,   label: 'Attendance' },
  { to: '/student/assignments',icon: ClipboardList,   label: 'Assignments' },
  { to: '/student/timetable',  icon: Clock,           label: 'Timetable' },
  { to: '/student/fees',       icon: CreditCard,      label: 'Fees' },
  { to: '/student/announcements', icon: Megaphone,    label: 'Notices' },
];

const adminNav = [
  { to: '/admin',              icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/students',     icon: Users,           label: 'Students' },
  { to: '/admin/courses',      icon: BookOpen,        label: 'Courses' },
  { to: '/admin/grades',       icon: GraduationCap,   label: 'Grades' },
  { to: '/admin/attendance',   icon: CalendarCheck,   label: 'Attendance' },
  { to: '/admin/assignments',  icon: ClipboardList,   label: 'Assignments' },
  { to: '/admin/timetable',    icon: Clock,           label: 'Timetable' },
  { to: '/admin/fees',         icon: CreditCard,      label: 'Fees' },
  { to: '/admin/announcements',icon: Megaphone,       label: 'Notices' },
];

export default function Sidebar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const navItems = isAdmin ? adminNav : studentNav;

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside className="w-64 min-h-screen glass-dark border-r border-slate-200/80 flex flex-col shadow-lg">
      {/* Logo */}
      <div className="p-6 border-b border-slate-200/60">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-600 to-accent-purple flex items-center justify-center shadow-md">
            <School size={20} className="text-white" />
          </div>
          <div>
            <p className="text-slate-900 font-bold text-sm leading-tight">Student</p>
            <p className="gradient-text font-black text-base leading-tight">Portal</p>
          </div>
        </div>
      </div>

      {/* User info */}
      <div className="px-4 py-4 border-b border-slate-200/60">
        <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-100/80 border border-slate-200/60">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 to-accent-purple flex items-center justify-center text-white font-bold text-sm flex-shrink-0 shadow-sm">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div className="min-w-0">
            <p className="text-slate-800 text-sm font-semibold truncate">{user?.name}</p>
            <p className="text-slate-500 text-xs capitalize">{user?.role?.toLowerCase()}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/student' || to === '/admin'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 group ${
                isActive
                  ? 'bg-primary-600 text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`
            }
          >
            <Icon size={18} className="flex-shrink-0" />
            <span className="flex-1">{label}</span>
            <ChevronRight size={14} className="opacity-0 group-hover:opacity-60 transition-opacity" />
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-slate-200/60">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:text-red-600 hover:bg-red-50 transition-all duration-200"
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
