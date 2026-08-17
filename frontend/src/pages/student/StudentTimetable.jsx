import { useEffect, useState } from 'react';
import { getMyTimetable } from '../../api';
import { LoadingSpinner, PageHeader } from '../../components/common/UIComponents';

const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
const COLORS = ['from-indigo-500/20 to-indigo-600/10 border-indigo-500/30 text-indigo-400',
                'from-purple-500/20 to-purple-600/10 border-purple-500/30 text-purple-400',
                'from-cyan-500/20 to-cyan-600/10 border-cyan-500/30 text-cyan-400',
                'from-emerald-500/20 to-emerald-600/10 border-emerald-500/30 text-emerald-400',
                'from-amber-500/20 to-amber-600/10 border-amber-500/30 text-amber-400'];

export default function StudentTimetable() {
  const [timetable, setTimetable] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyTimetable().then(r => setTimetable(r.data.data || [])).finally(() => setLoading(false));
  }, []);

  const grouped = DAYS.reduce((acc, day) => {
    acc[day] = timetable.filter(t => t.dayOfWeek === day)
      .sort((a, b) => a.startTime?.localeCompare(b.startTime));
    return acc;
  }, {});

  const courseColorMap = {};
  [...new Set(timetable.map(t => t.courseId))].forEach((id, i) => {
    courseColorMap[id] = COLORS[i % COLORS.length];
  });

  const today = DAYS[new Date().getDay() - 1] || '';

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <PageHeader title="Weekly Timetable" subtitle="Your class schedule from enrolled courses" />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {DAYS.map(day => (
          <div key={day} className={`glass rounded-2xl border overflow-hidden transition-all shadow-sm ${day === today ? 'border-primary-500/60' : 'border-slate-200/80'}`}>
            <div className={`px-4 py-3 flex items-center justify-between ${day === today ? 'bg-primary-100/70 border-b border-primary-200' : 'bg-slate-100/80 border-b border-slate-200'}`}>
              <h3 className={`font-bold text-sm capitalize ${day === today ? 'text-primary-800' : 'text-slate-800'}`}>
                {day.charAt(0) + day.slice(1).toLowerCase()}
              </h3>
              {day === today && <span className="badge-info">Today</span>}
              {grouped[day].length === 0 && <span className="text-slate-500 text-xs font-medium">No classes</span>}
            </div>
            <div className="p-3 space-y-2">
              {grouped[day].map(t => (
                <div key={t.id} className="p-3 rounded-xl border border-slate-200 bg-white/90 shadow-sm flex items-start gap-3">
                  <div className="flex-shrink-0 text-center w-16 text-slate-700 font-bold">
                    <p className="text-xs">{t.startTime?.slice(0,5)}</p>
                    <p className="text-xs text-slate-400">→</p>
                    <p className="text-xs">{t.endTime?.slice(0,5)}</p>
                  </div>
                  <div className="min-w-0">
                    <p className="text-slate-900 font-bold text-xs truncate">{t.courseName}</p>
                    <p className="text-primary-700 text-xs font-bold">{t.courseCode}</p>
                    <p className="text-slate-600 text-xs mt-0.5 font-medium">📍 {t.room} · {t.instructor}</p>
                  </div>
                </div>
              ))}
              {grouped[day].length === 0 && (
                <p className="text-slate-500 text-sm text-center py-4 font-medium">Free day 🎉</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
