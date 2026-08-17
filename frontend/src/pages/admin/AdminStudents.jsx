import { useEffect, useState } from 'react';
import { getAllStudents, deleteStudent } from '../../api';
import { LoadingSpinner, PageHeader, Badge } from '../../components/common/UIComponents';
import toast from 'react-hot-toast';
import { Trash2, Search } from 'lucide-react';

export default function AdminStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => { getAllStudents().then(r => setStudents(r.data.data || [])).finally(() => setLoading(false)); }, []);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete student "${name}"?`)) return;
    try {
      await deleteStudent(id);
      setStudents(s => s.filter(x => x.id !== id));
      toast.success('Student deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const filtered = students.filter(s =>
    s.name?.toLowerCase().includes(search.toLowerCase()) ||
    s.rollNumber?.toLowerCase().includes(search.toLowerCase()) ||
    s.department?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <PageHeader title="Students" subtitle={`${students.length} total students`} />
      <div className="relative max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 z-10 pointer-events-none" />
        <input className="input-field !pl-9 font-semibold text-slate-900" placeholder="Search by name, roll, department..."
          value={search} onChange={e => setSearch(e.target.value)} />
      </div>
      <div className="glass rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-slate-100/80 border-b border-slate-200">
            <tr>{['Name','Roll No.','Department','Year/Sem','CGPA','Phone','Action'].map(h=>(
              <th key={h} className="text-left px-4 py-3 text-slate-700 font-bold text-xs capitalize">{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {filtered.map(s => (
              <tr key={s.id} className="table-row">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-purple flex items-center justify-center text-white text-xs font-bold flex-shrink-0 shadow-sm">
                      {s.name?.charAt(0)}
                    </div>
                    <div><p className="text-slate-900 font-semibold">{s.name}</p><p className="text-slate-500 text-xs">{s.email}</p></div>
                  </div>
                </td>
                <td className="px-4 py-3"><span className="badge-info">{s.rollNumber}</span></td>
                <td className="px-4 py-3 text-slate-700 font-medium">{s.department}</td>
                <td className="px-4 py-3 text-slate-600 font-medium">Y{s.year} / S{s.semester}</td>
                <td className="px-4 py-3 text-slate-900 font-bold">{s.cgpa?.toFixed(2) || '—'}</td>
                <td className="px-4 py-3 text-slate-600">{s.phone || '—'}</td>
                <td className="px-4 py-3">
                  <button onClick={() => handleDelete(s.id, s.name)} className="btn-danger text-xs py-1.5 px-3 flex items-center gap-1">
                    <Trash2 size={12} /> Delete
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && <tr><td colSpan={7} className="text-center text-slate-500 py-12 font-medium">No students found</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
