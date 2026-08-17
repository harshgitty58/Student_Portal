import { useEffect, useState } from 'react';
import { getAllGrades, getAllStudents, getAllCourses, saveGrade, deleteGrade } from '../../api';
import { LoadingSpinner, PageHeader, Badge, Modal } from '../../components/common/UIComponents';
import toast from 'react-hot-toast';
import { Plus, Trash2 } from 'lucide-react';

const empty = { studentId:'', courseId:'', marks:'', semester:'Sem 5', internalMarks:'', externalMarks:'' };

export default function AdminGrades() {
  const [grades, setGrades] = useState([]);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(empty);

  useEffect(() => {
    Promise.all([getAllGrades(), getAllStudents(), getAllCourses()])
      .then(([g,s,c]) => { setGrades(g.data.data||[]); setStudents(s.data.data||[]); setCourses(c.data.data||[]); })
      .finally(() => setLoading(false));
  }, []);

  const reload = () => getAllGrades().then(r => setGrades(r.data.data||[]));
  const set = k => e => setForm({ ...form, [k]: e.target.value });

  const handleSave = async () => {
    try { await saveGrade({ ...form, marks: Number(form.marks), internalMarks: Number(form.internalMarks), externalMarks: Number(form.externalMarks) }); await reload(); setModal(false); toast.success('Grade saved'); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this grade?')) return;
    try { await deleteGrade(id); await reload(); toast.success('Deleted'); }
    catch { toast.error('Failed'); }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <PageHeader title="Grade Management" subtitle={`${grades.length} grade records`}
        action={<button onClick={() => { setForm(empty); setModal(true); }} className="btn-primary flex items-center gap-2"><Plus size={16}/> Add Grade</button>}
      />
      <div className="glass rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-slate-100/80 border-b border-slate-200">
            <tr>{['Student','Roll No.','Course','Marks','Grade','Points','Semester','Action'].map(h=>(
              <th key={h} className="text-left px-4 py-3 text-slate-700 font-bold text-xs capitalize">{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {grades.map(g => (
              <tr key={g.id} className="table-row">
                <td className="px-4 py-3 text-slate-900 font-semibold">{g.studentName}</td>
                <td className="px-4 py-3"><span className="badge-info">{g.rollNumber}</span></td>
                <td className="px-4 py-3 text-slate-700 font-medium">{g.courseName}</td>
                <td className="px-4 py-3 text-slate-900 font-bold">{g.marks}</td>
                <td className="px-4 py-3"><Badge status={g.grade} /></td>
                <td className="px-4 py-3 text-slate-600 font-medium">{g.gradePoints}</td>
                <td className="px-4 py-3 text-slate-600">{g.semester}</td>
                <td className="px-4 py-3">
                  <button onClick={() => handleDelete(g.id)} className="btn-danger text-xs py-1.5 px-3"><Trash2 size={12} /></button>
                </td>
              </tr>
            ))}
            {grades.length === 0 && <tr><td colSpan={8} className="text-center text-slate-500 py-12">No grades</td></tr>}
          </tbody>
        </table>
      </div>

      <Modal isOpen={modal} onClose={() => setModal(false)} title="Add Grade">
        <div className="space-y-4">
          <div><label className="block text-xs font-medium text-slate-400 mb-1">Student</label>
            <select className="input-field text-sm" value={form.studentId} onChange={set('studentId')}>
              <option value="">Select student</option>
              {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.rollNumber})</option>)}
            </select></div>
          <div><label className="block text-xs font-medium text-slate-400 mb-1">Course</label>
            <select className="input-field text-sm" value={form.courseId} onChange={set('courseId')}>
              <option value="">Select course</option>
              {courses.map(c => <option key={c.id} value={c.id}>{c.name} ({c.code})</option>)}
            </select></div>
          <div className="grid grid-cols-3 gap-4">
            {[['Marks','marks'],['Internal','internalMarks'],['External','externalMarks']].map(([l,k]) => (
              <div key={k}><label className="block text-xs font-medium text-slate-400 mb-1">{l}</label><input type="number" className="input-field text-sm" value={form[k]} onChange={set(k)} /></div>
            ))}
          </div>
          <div><label className="block text-xs font-medium text-slate-400 mb-1">Semester</label>
            <select className="input-field text-sm" value={form.semester} onChange={set('semester')}>
              {['Sem 1','Sem 2','Sem 3','Sem 4','Sem 5','Sem 6','Sem 7','Sem 8'].map(s=><option key={s}>{s}</option>)}
            </select></div>
          <div className="flex gap-3 pt-2">
            <button onClick={() => setModal(false)} className="btn-secondary flex-1">Cancel</button>
            <button onClick={handleSave} className="btn-primary flex-1">Save Grade</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
