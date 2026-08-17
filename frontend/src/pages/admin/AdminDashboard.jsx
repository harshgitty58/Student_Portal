import { useEffect, useState } from 'react';
import { getDashboardStats } from '../../api';
import { StatCard, LoadingSpinner } from '../../components/common/UIComponents';
import { Users, BookOpen, GraduationCap, CreditCard, Megaphone, UserCheck } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts';

const mockEnrollTrend = [
  { month: 'Apr', enrollments: 45 }, { month: 'May', enrollments: 58 },
  { month: 'Jun', enrollments: 72 }, { month: 'Jul', enrollments: 61 },
  { month: 'Aug', enrollments: 89 },
];

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { getDashboardStats().then(r => setStats(r.data.data)).finally(() => setLoading(false)); }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="glass rounded-2xl p-6 bg-gradient-to-r from-primary-600/10 to-accent-purple/10 border border-primary-500/30 shadow-sm">
        <h2 className="text-2xl font-black text-slate-900">Admin Dashboard</h2>
        <p className="text-slate-600 mt-1 font-medium">System overview and quick statistics</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        <StatCard icon={Users}       label="Students"     value={stats?.totalStudents || 0}     color="indigo" />
        <StatCard icon={BookOpen}    label="Courses"      value={stats?.totalCourses || 0}      color="cyan"   />
        <StatCard icon={UserCheck}   label="Enrollments"  value={stats?.totalEnrollments || 0}  color="purple" />
        <StatCard icon={CreditCard}  label="Pending Fees" value={stats?.pendingFees || 0}       color="amber"  />
        <StatCard icon={Megaphone}   label="Notices"      value={stats?.totalAnnouncements || 0} color="green" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass rounded-2xl p-5 border border-slate-200/80 shadow-sm">
          <h3 className="text-slate-900 font-bold mb-4">Enrollment Trend</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={mockEnrollTrend}>
              <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
              <XAxis dataKey="month" tick={{ fill:'#64748b', fontSize:12 }} />
              <YAxis tick={{ fill:'#64748b', fontSize:12 }} />
              <Tooltip contentStyle={{ background:'#ffffff', border:'1px solid #cbd5e1', borderRadius:12, color: '#0f172a' }} />
              <Line type="monotone" dataKey="enrollments" stroke="#4f46e5" strokeWidth={3} dot={{ fill:'#4f46e5', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="glass rounded-2xl p-5 border border-slate-200/80 shadow-sm">
          <h3 className="text-slate-900 font-bold mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Add Student', icon: Users, href: '/admin/students' },
              { label: 'Add Course', icon: BookOpen, href: '/admin/courses' },
              { label: 'Post Notice', icon: Megaphone, href: '/admin/announcements' },
              { label: 'Manage Fees', icon: CreditCard, href: '/admin/fees' },
            ].map(({ label, icon: Icon, href }) => (
              <a key={label} href={href}
                className="glass p-4 rounded-xl border border-slate-200/80 hover:border-primary-500/50 flex flex-col items-center gap-2 text-sm font-semibold text-slate-700 hover:text-primary-600 transition-all group shadow-sm">
                <Icon size={24} className="group-hover:scale-110 transition-transform text-primary-600" />
                {label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
