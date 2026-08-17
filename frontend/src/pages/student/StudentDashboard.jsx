import { useEffect, useState } from 'react';
import { getDashboardStats, getAnnouncements } from '../../api';
import { StatCard, LoadingSpinner, Badge } from '../../components/common/UIComponents';
import { BookOpen, GraduationCap, CalendarCheck, CreditCard, Megaphone, ClipboardList } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Tooltip } from 'recharts';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getDashboardStats(), getAnnouncements()])
      .then(([s, n]) => { setStats(s.data.data); setNotices(n.data.data?.slice(0, 4) || []); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const radarData = [
    { subject: 'Attendance', A: stats?.overallAttendance || 0, fullMark: 100 },
    { subject: 'CGPA', A: ((stats?.cgpa || 0) / 10) * 100, fullMark: 100 },
    { subject: 'Assignments', A: 75, fullMark: 100 },
    { subject: 'Fees', A: stats?.pendingFeeAmount > 0 ? 40 : 100, fullMark: 100 },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="glass rounded-2xl p-6 bg-gradient-to-r from-primary-600/10 to-accent-purple/10 border border-primary-500/30 shadow-sm">
        <h2 className="text-2xl font-black text-slate-900">Welcome back, {user?.name?.split(' ')[0]}! 👋</h2>
        <p className="text-slate-600 mt-1 font-medium">Here's a summary of your academic progress.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={GraduationCap} label="CGPA" value={stats?.cgpa?.toFixed(2) || '—'} color="indigo" sub="Current" />
        <StatCard icon={CalendarCheck} label="Attendance" value={`${stats?.overallAttendance || 0}%`} color={stats?.overallAttendance >= 75 ? 'green' : 'red'} sub="Overall" />
        <StatCard icon={BookOpen} label="Enrolled" value={stats?.enrolledCourses || 0} color="cyan" sub="Courses" />
        <StatCard icon={CreditCard} label="Pending Fees" value={`₹${(stats?.pendingFeeAmount || 0).toLocaleString()}`} color={stats?.pendingFeeAmount > 0 ? 'amber' : 'green'} sub="Total due" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Radar Chart */}
        <div className="glass rounded-2xl p-5 border border-slate-200/80 shadow-sm">
          <h3 className="text-slate-900 font-bold mb-4">Performance Overview</h3>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#cbd5e1" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#475569', fontSize: 12, fontWeight: 600 }} />
              <Radar name="You" dataKey="A" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.25} />
              <Tooltip contentStyle={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: 12, color: '#0f172a' }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Announcements */}
        <div className="glass rounded-2xl p-5 border border-slate-200/80 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Megaphone size={18} className="text-primary-600" />
            <h3 className="text-slate-900 font-bold">Latest Notices</h3>
          </div>
          <div className="space-y-3">
            {notices.length === 0 && <p className="text-slate-500 text-sm">No announcements yet</p>}
            {notices.map(n => (
              <div key={n.id} className="p-3 bg-white/80 rounded-xl border border-slate-200 hover:border-primary-500/40 transition-colors shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-slate-900 text-sm font-bold">{n.title}</p>
                  {n.pinned && <span className="badge-purple text-xs flex-shrink-0">Pinned</span>}
                </div>
                <p className="text-slate-600 text-xs mt-1 line-clamp-2">{n.content}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
