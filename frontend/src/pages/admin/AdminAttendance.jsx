import { useEffect, useState } from 'react';
import { getAllStudents, getAllCourses, markAttendance } from '../../api';
import { LoadingSpinner, PageHeader, Badge } from '../../components/common/UIComponents';
import toast from 'react-hot-toast';

export default function AdminAttendance() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendance, setAttendance] = useState({}); // studentId -> status
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([getAllStudents(), getAllCourses()])
      .then(([s, c]) => { 
        setStudents(s.data.data || []); 
        const courseList = c.data.data || [];
        setCourses(courseList); 
        if (courseList.length > 0) setSelectedCourse(courseList[0].id.toString());
      })
      .finally(() => setLoading(false));
  }, []);

  const toggle = (id) => {
    setAttendance(prev => ({ ...prev, [id]: prev[id] === 'PRESENT' ? 'ABSENT' : 'PRESENT' }));
  };

  const markAll = (status) => {
    const bulk = {};
    students.forEach(s => { bulk[s.id] = status; });
    setAttendance(bulk);
  };

  const handleSave = async () => {
    if (!selectedCourse) return toast.error('Select a course first');
    setSaving(true);
    try {
      for (const [studentId, status] of Object.entries(attendance)) {
        await markAttendance({ studentId: Number(studentId), courseId: Number(selectedCourse), date, status });
      }
      toast.success('Attendance saved!');
    } catch { toast.error('Failed to save attendance'); }
    finally { setSaving(false); }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <PageHeader title="Mark Attendance" subtitle="Record daily student attendance" />

      <div className="glass rounded-2xl p-5 border border-dark-700">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Course</label>
            <select className="input-field text-sm" value={selectedCourse} onChange={e => setSelectedCourse(e.target.value)}>
              <option value="">Select course...</option>
              {courses.map(c => <option key={c.id} value={c.id}>{c.name} ({c.code})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Date</label>
            <input type="date" className="input-field text-sm" value={date} onChange={e => setDate(e.target.value)} />
          </div>
          <div className="flex items-end gap-2">
            <button onClick={() => markAll('PRESENT')} className="btn-secondary text-sm flex-1">All Present</button>
            <button onClick={() => markAll('ABSENT')} className="btn-danger text-sm flex-1">All Absent</button>
          </div>
        </div>

        <div className="space-y-2 max-h-96 overflow-y-auto">
          {students.map(s => {
            const status = attendance[s.id] || 'PRESENT';
            return (
              <div key={s.id} className="flex items-center justify-between p-3 bg-white/80 rounded-xl border border-slate-200 hover:border-slate-300 transition-colors shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-purple flex items-center justify-center text-white text-xs font-bold shadow-sm">
                    {s.name?.charAt(0)}
                  </div>
                  <div>
                    <p className="text-slate-900 text-sm font-semibold">{s.name}</p>
                    <p className="text-slate-500 text-xs font-medium">{s.rollNumber} · {s.department}</p>
                  </div>
                </div>
                <button
                  onClick={() => toggle(s.id)}
                  className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    status === 'PRESENT'
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'bg-red-500/20 text-red-400 border border-red-500/30'
                  }`}>
                  {status}
                </button>
              </div>
            );
          })}
        </div>

        <button onClick={handleSave} disabled={saving} className="btn-primary mt-4 w-full flex items-center justify-center gap-2">
          {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : null}
          Save Attendance
        </button>
      </div>
    </div>
  );
}
