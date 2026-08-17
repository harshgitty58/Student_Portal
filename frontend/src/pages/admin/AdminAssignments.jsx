import { useEffect, useState } from 'react';
import { getAllAssignments, getAllCourses, createAssignment, deleteAssignment, getSubmissions, gradeSubmission } from '../../api';
import { LoadingSpinner, PageHeader, Badge, Modal } from '../../components/common/UIComponents';
import toast from 'react-hot-toast';
import { Plus, Trash2, Eye } from 'lucide-react';
import { format } from 'date-fns';

const empty = { courseId:'', title:'', description:'', dueDate:'', maxMarks:100 };

export default function AdminAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createModal, setCreateModal] = useState(false);
  const [submissionsModal, setSubmissionsModal] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [form, setForm] = useState(empty);

  useEffect(() => {
    Promise.all([getAllAssignments(), getAllCourses()])
      .then(([a,c]) => { setAssignments(a.data.data||[]); setCourses(c.data.data||[]); })
      .finally(() => setLoading(false));
  }, []);

  const reload = () => getAllAssignments().then(r => setAssignments(r.data.data||[]));
  const set = k => e => setForm({...form, [k]: e.target.value});

  const handleCreate = async () => {
    try {
      await createAssignment({...form, courseId: Number(form.courseId), maxMarks: Number(form.maxMarks)});
      await reload(); setCreateModal(false); toast.success('Assignment created');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete assignment?')) return;
    try { await deleteAssignment(id); await reload(); toast.success('Deleted'); }
    catch { toast.error('Failed'); }
  };

  const viewSubmissions = async (a) => {
    const r = await getSubmissions(a.id);
    setSubmissions(r.data.data || []);
    setSubmissionsModal(a);
  };

  const handleGrade = async (subId, marks) => {
    await gradeSubmission(subId, Number(marks));
    const r = await getSubmissions(submissionsModal.id);
    setSubmissions(r.data.data || []);
    toast.success('Graded!');
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <PageHeader title="Assignments" subtitle={`${assignments.length} assignments`}
        action={<button onClick={() => { setForm(empty); setCreateModal(true); }} className="btn-primary flex items-center gap-2"><Plus size={16}/> Add Assignment</button>}
      />
      <div className="glass rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-slate-100/80 border-b border-slate-200">
            <tr>{['Title','Course','Due Date','Max Marks','Actions'].map(h=>(
              <th key={h} className="text-left px-4 py-3 text-slate-700 font-bold text-xs capitalize">{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {assignments.map(a => (
              <tr key={a.id} className="table-row">
                <td className="px-4 py-3 text-slate-900 font-semibold">{a.title}</td>
                <td className="px-4 py-3"><span className="badge-info">{a.courseCode}</span></td>
                <td className="px-4 py-3 text-slate-600 font-medium">{a.dueDate ? format(new Date(a.dueDate),'dd MMM yyyy') : '—'}</td>
                <td className="px-4 py-3 text-slate-800 font-bold">{a.maxMarks}</td>
                <td className="px-4 py-3 flex gap-2">
                  <button onClick={() => viewSubmissions(a)} className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1"><Eye size={12}/> Submissions</button>
                  <button onClick={() => handleDelete(a.id)} className="btn-danger text-xs py-1.5 px-3"><Trash2 size={12}/></button>
                </td>
              </tr>
            ))}
            {assignments.length === 0 && <tr><td colSpan={5} className="text-center text-slate-500 py-12">No assignments</td></tr>}
          </tbody>
        </table>
      </div>

      <Modal isOpen={createModal} onClose={() => setCreateModal(false)} title="Create Assignment">
        <div className="space-y-4">
          <div><label className="block text-xs font-medium text-slate-400 mb-1">Course</label>
            <select className="input-field text-sm" value={form.courseId} onChange={set('courseId')}>
              <option value="">Select course</option>
              {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select></div>
          <div><label className="block text-xs font-medium text-slate-400 mb-1">Title</label><input className="input-field text-sm" value={form.title} onChange={set('title')} /></div>
          <div><label className="block text-xs font-medium text-slate-400 mb-1">Description</label><textarea className="input-field text-sm h-20 resize-none" value={form.description} onChange={set('description')} /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-xs font-medium text-slate-400 mb-1">Due Date</label><input type="date" className="input-field text-sm" value={form.dueDate} onChange={set('dueDate')} /></div>
            <div><label className="block text-xs font-medium text-slate-400 mb-1">Max Marks</label><input type="number" className="input-field text-sm" value={form.maxMarks} onChange={set('maxMarks')} /></div>
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={() => setCreateModal(false)} className="btn-secondary flex-1">Cancel</button>
            <button onClick={handleCreate} className="btn-primary flex-1">Create</button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={!!submissionsModal} onClose={() => setSubmissionsModal(null)} title={`Submissions: ${submissionsModal?.title}`}>
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {submissions.map(s => (
            <div key={s.id} className="p-3 bg-dark-800 rounded-xl border border-dark-700 flex items-center justify-between gap-3">
              <div><p className="text-white text-sm font-medium">{s.studentName}</p><p className="text-slate-500 text-xs">{s.rollNumber}</p>
                <Badge status={s.status} /></div>
              <div className="flex items-center gap-2">
                {s.status !== 'GRADED' ? (
                  <div className="flex items-center gap-2">
                    <input id={`marks-${s.id}`} type="number" placeholder="marks" className="input-field text-sm w-20"
                      onBlur={e => e.target.value && handleGrade(s.id, e.target.value)} />
                  </div>
                ) : <span className="text-emerald-400 text-sm font-bold">{s.marks}/{s.maxMarks}</span>}
              </div>
            </div>
          ))}
          {submissions.length === 0 && <p className="text-slate-500 text-center py-8">No submissions yet</p>}
        </div>
      </Modal>
    </div>
  );
}
