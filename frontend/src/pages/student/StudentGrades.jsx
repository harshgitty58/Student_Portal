import { useEffect, useState } from 'react';
import { getMyGrades } from '../../api';
import { LoadingSpinner, PageHeader, Badge } from '../../components/common/UIComponents';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function StudentGrades() {
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [semester, setSemester] = useState('');

  useEffect(() => {
    getMyGrades(semester || null)
      .then(r => setGrades(r.data.data || []))
      .finally(() => setLoading(false));
  }, [semester]);

  const cgpa = grades.length
    ? (grades.reduce((s, g) => s + (g.gradePoints * g.credits), 0) / grades.reduce((s, g) => s + g.credits, 0)).toFixed(2)
    : '—';

  const barData = grades.map(g => ({ name: g.courseCode, marks: g.marks, grade: g.grade }));
  const gradeColor = (g) => ({ 'A+':'#10b981','A':'#6366f1','B+':'#06b6d4','B':'#8b5cf6','C':'#f59e0b','D':'#f97316','F':'#ef4444' })[g] || '#6366f1';

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Grades & Results"
        subtitle="Your academic performance"
        action={
          <select className="input-field w-48 text-sm" value={semester} onChange={e => setSemester(e.target.value)}>
            <option value="">All Semesters</option>
            {['Sem 1','Sem 2','Sem 3','Sem 4','Sem 5','Sem 6','Sem 7','Sem 8'].map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        }
      />

      {/* CGPA Banner */}
      <div className="glass rounded-2xl p-6 bg-gradient-to-r from-primary-600/20 to-accent-purple/10 border border-primary-500/20 flex items-center gap-6">
        <div className="text-center">
          <p className="text-slate-400 text-sm">Current CGPA</p>
          <p className="text-5xl font-black gradient-text">{cgpa}</p>
        </div>
        <div className="flex-1 grid grid-cols-3 gap-3 text-center text-sm">
          <div className="bg-white/80 border border-slate-200 shadow-sm rounded-xl p-3"><p className="text-slate-600 font-semibold">Courses</p><p className="text-slate-900 font-extrabold text-xl">{grades.length}</p></div>
          <div className="bg-white/80 border border-slate-200 shadow-sm rounded-xl p-3"><p className="text-slate-600 font-semibold">Credits</p><p className="text-slate-900 font-extrabold text-xl">{grades.reduce((s,g)=>s+g.credits,0)}</p></div>
          <div className="bg-white/80 border border-slate-200 shadow-sm rounded-xl p-3"><p className="text-slate-600 font-semibold">Best</p><p className="text-slate-900 font-extrabold text-xl">{grades.length ? Math.max(...grades.map(g=>g.marks)).toFixed(0) : '—'}</p></div>
        </div>
      </div>

      {/* Bar chart */}
      {grades.length > 0 && (
        <div className="glass rounded-2xl p-5 border border-slate-200/80 shadow-sm">
          <h3 className="text-slate-900 font-bold mb-4">Marks Overview</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={barData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <XAxis dataKey="name" tick={{ fill: '#475569', fontSize: 12, fontWeight: 600 }} />
              <YAxis domain={[0,100]} tick={{ fill: '#475569', fontSize: 12, fontWeight: 600 }} />
              <Tooltip contentStyle={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: 12, color: '#0f172a' }}
                formatter={(v, n, p) => [`${v}% (${p.payload.grade})`, 'Marks']} />
              <Bar dataKey="marks" radius={[6,6,0,0]}>
                {barData.map((entry, i) => <Cell key={i} fill={gradeColor(entry.grade)} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Grade table */}
      <div className="glass rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-slate-100/80 border-b border-slate-200">
            <tr>{['Course','Code','Marks','Internal','External','Grade','Points','Credits'].map(h=>(
              <th key={h} className="text-left px-4 py-3 text-slate-700 font-bold text-xs capitalize">{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {grades.map(g => (
              <tr key={g.id} className="table-row">
                <td className="px-4 py-3 text-slate-900 font-semibold">{g.courseName}</td>
                <td className="px-4 py-3"><span className="badge-info">{g.courseCode}</span></td>
                <td className="px-4 py-3 text-slate-900 font-bold">{g.marks}</td>
                <td className="px-4 py-3 text-slate-600 font-medium">{g.internalMarks?.toFixed(1) || '—'}</td>
                <td className="px-4 py-3 text-slate-600 font-medium">{g.externalMarks?.toFixed(1) || '—'}</td>
                <td className="px-4 py-3"><Badge status={g.grade} /></td>
                <td className="px-4 py-3 text-slate-800 font-bold">{g.gradePoints}</td>
                <td className="px-4 py-3 text-slate-600 font-medium">{g.credits}</td>
              </tr>
            ))}
            {grades.length === 0 && (
              <tr><td colSpan={8} className="text-center text-slate-500 py-12">No grades found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
