import { useEffect, useState } from 'react';
import { getMyAssignments, submitAssignment } from '../../api';
import { LoadingSpinner, PageHeader, Badge, Modal } from '../../components/common/UIComponents';
import toast from 'react-hot-toast';
import { ClipboardList, Upload, Calendar } from 'lucide-react';
import { format, isPast, differenceInDays } from 'date-fns';

export default function StudentAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ fileUrl: '', notes: '' });

  useEffect(() => {
    getMyAssignments().then(r => setAssignments(r.data.data || [])).finally(() => setLoading(false));
  }, []);

  const handleSubmit = async () => {
    try {
      await submitAssignment(modal.id, form);
      const r = await getMyAssignments();
      setAssignments(r.data.data || []);
      setModal(null);
      toast.success('Assignment submitted!');
    } catch (err) { toast.error(err.response?.data?.message || 'Submission failed'); }
  };

  const getDueSeverity = (dueDate, submitted) => {
    if (submitted) return 'text-emerald-400';
    if (isPast(new Date(dueDate))) return 'text-red-400';
    const days = differenceInDays(new Date(dueDate), new Date());
    return days <= 2 ? 'text-amber-400' : 'text-slate-400';
  };

  if (loading) return <LoadingSpinner />;

  const pending = assignments.filter(a => !a.submitted).length;
  const submitted = assignments.filter(a => a.submitted).length;

  return (
    <div className="space-y-6">
      <PageHeader title="Assignments" subtitle={`${pending} pending · ${submitted} submitted`} />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {assignments.map(a => (
          <div key={a.id} className={`glass rounded-2xl p-5 border transition-all hover:scale-[1.01] shadow-sm ${a.submitted ? 'border-emerald-300 bg-emerald-50/20' : isPast(new Date(a.dueDate)) ? 'border-red-300 bg-red-50/20' : 'border-slate-200/80 hover:border-primary-500/50'}`}>
            <div className="flex items-start justify-between mb-3">
              <span className="badge-info text-xs">{a.courseCode}</span>
              <Badge status={a.submitted ? (a.submissionStatus || 'SUBMITTED') : (isPast(new Date(a.dueDate)) ? 'ABSENT' : 'PENDING')} />
            </div>
            <h3 className="text-slate-900 font-bold text-sm mb-1">{a.title}</h3>
            <p className="text-slate-600 text-xs line-clamp-2 mb-3 font-medium">{a.description}</p>
            <div className="flex items-center justify-between text-xs font-medium">
              <span className={`flex items-center gap-1 font-semibold ${getDueSeverity(a.dueDate, a.submitted)}`}>
                <Calendar size={12} />
                Due: {format(new Date(a.dueDate), 'dd MMM yyyy')}
              </span>
              <span className="text-slate-600">Max: {a.maxMarks}</span>
            </div>
            {a.submitted && a.submittedMarks != null && (
              <p className="text-emerald-700 text-xs font-bold mt-2">✓ Marks: {a.submittedMarks}/{a.maxMarks}</p>
            )}
            {!a.submitted && (
              <button onClick={() => { setModal(a); setForm({ fileUrl: '', notes: '' }); }}
                className="btn-primary w-full mt-3 flex items-center justify-center gap-2 text-sm py-2">
                <Upload size={14} /> Submit
              </button>
            )}
          </div>
        ))}
        {assignments.length === 0 && (
          <div className="col-span-3 text-center text-slate-500 py-16 font-medium">No assignments found</div>
        )}
      </div>

      <Modal isOpen={!!modal} onClose={() => setModal(null)} title={`Submit: ${modal?.title}`}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">File URL / Link</label>
            <input className="input-field" placeholder="https://drive.google.com/..." value={form.fileUrl} onChange={e => setForm({...form, fileUrl: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Notes (optional)</label>
            <textarea className="input-field h-24 resize-none" placeholder="Any notes for your submission..." value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} />
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={() => setModal(null)} className="btn-secondary flex-1">Cancel</button>
            <button onClick={handleSubmit} className="btn-primary flex-1 flex items-center justify-center gap-2"><Upload size={16} /> Submit</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
