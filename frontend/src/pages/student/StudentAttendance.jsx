import { useEffect, useState } from 'react';
import { getMyAttendanceSummary } from '../../api';
import { LoadingSpinner, PageHeader } from '../../components/common/UIComponents';
import { RadialBarChart, RadialBar, ResponsiveContainer, Tooltip } from 'recharts';

export default function StudentAttendance() {
  const [summary, setSummary] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyAttendanceSummary()
      .then(r => setSummary(r.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  const overall = summary.length
    ? (summary.reduce((s, a) => s + (a.attendancePercentage || 0), 0) / summary.length).toFixed(1)
    : 0;

  const getColor = (pct) => pct >= 75 ? '#10b981' : pct >= 60 ? '#f59e0b' : '#ef4444';
  const getStatus = (pct) => pct >= 75 ? 'Safe' : pct >= 60 ? 'At Risk' : 'Critical';

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <PageHeader title="Attendance" subtitle="Track your attendance across all courses" />

      {/* Overall */}
      <div className="glass rounded-2xl p-6 border border-dark-700 flex items-center gap-8">
        <div className="relative">
          <svg className="w-28 h-28 -rotate-90">
            <circle cx="56" cy="56" r="48" fill="none" stroke="#1e293b" strokeWidth="10" />
            <circle cx="56" cy="56" r="48" fill="none" stroke={getColor(overall)}
              strokeWidth="10" strokeDasharray={`${(overall / 100) * 301.6} 301.6`}
              strokeLinecap="round" />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-2xl font-black text-slate-900">{overall}%</span>
          </div>
        </div>
        <div>
          <p className="text-slate-600 text-sm font-semibold">Overall Attendance</p>
          <p className="text-3xl font-black text-slate-900">{overall}%</p>
          <p className={`text-sm font-bold mt-1`} style={{ color: getColor(overall) }}>{getStatus(overall)}</p>
          <p className="text-slate-500 text-xs mt-1 font-medium">Minimum required: 75%</p>
        </div>
      </div>

      {/* Course cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {summary.map((a, i) => {
          const pct = a.attendancePercentage || 0;
          const color = getColor(pct);
          return (
            <div key={i} className="glass rounded-2xl p-5 border border-slate-200/80 hover:border-primary-500/50 transition-all shadow-sm">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-slate-900 font-bold text-sm">{a.courseName}</h3>
                  <p className="text-slate-600 text-xs mt-0.5 font-medium">{a.presentCount || 0} / {a.totalCount || 0} classes</p>
                </div>
                <span className="text-lg font-black" style={{ color }}>{pct}%</span>
              </div>
              {/* Progress bar */}
              <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: color }} />
              </div>
              <div className="flex justify-between mt-2 text-xs text-slate-600 font-medium">
                <span>{getStatus(pct)}</span>
                <span>Need {Math.max(0, Math.ceil(0.75 * (a.totalCount || 0) - (a.presentCount || 0)))} more</span>
              </div>
            </div>
          );
        })}
        {summary.length === 0 && (
          <div className="col-span-3 text-center text-slate-500 py-16">No attendance data found</div>
        )}
      </div>
    </div>
  );
}
