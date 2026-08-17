import { useEffect, useState } from 'react';
import { getAllFees, createFee, deleteFee, payFee, getAllStudents } from '../../api';
import { LoadingSpinner, PageHeader, Badge, Modal } from '../../components/common/UIComponents';
import toast from 'react-hot-toast';
import { Plus, Trash2, CreditCard } from 'lucide-react';
import { format } from 'date-fns';

const empty = { studentId:'', feeType:'Tuition Fee', amount:'', description:'', dueDate:'' };

export default function AdminFees() {
  const [fees, setFees] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(empty);

  useEffect(() => {
    Promise.all([getAllFees(), getAllStudents()])
      .then(([f,s]) => { setFees(f.data.data||[]); setStudents(s.data.data||[]); })
      .finally(() => setLoading(false));
  }, []);

  const reload = () => getAllFees().then(r => setFees(r.data.data||[]));
  const set = k => e => setForm({...form, [k]: e.target.value});

  const handleCreate = async () => {
    try {
      await createFee({...form, studentId: Number(form.studentId), amount: Number(form.amount)});
      await reload(); setModal(false); toast.success('Fee created');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete fee?')) return;
    try { await deleteFee(id); await reload(); toast.success('Deleted'); }
    catch { toast.error('Failed'); }
  };

  const handlePay = async (id) => {
    try { await payFee(id, 'Admin'); await reload(); toast.success('Marked as paid'); }
    catch { toast.error('Failed'); }
  };

  const pending = fees.filter(f=>f.status==='PENDING').reduce((s,f)=>s+f.amount,0);
  const paid = fees.filter(f=>f.status==='PAID').reduce((s,f)=>s+f.amount,0);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <PageHeader title="Fee Management" subtitle={`${fees.length} fee records`}
        action={<button onClick={() => { setForm(empty); setModal(true); }} className="btn-primary flex items-center gap-2"><Plus size={16}/> Add Fee</button>}
      />
      <div className="grid grid-cols-3 gap-4">
        <div className="glass rounded-2xl p-5 border border-amber-300 bg-amber-50/50 shadow-sm">
          <p className="text-slate-600 text-sm font-semibold">Total Pending</p><p className="text-2xl font-black text-amber-700">₹{pending.toLocaleString()}</p>
        </div>
        <div className="glass rounded-2xl p-5 border border-emerald-300 bg-emerald-50/50 shadow-sm">
          <p className="text-slate-600 text-sm font-semibold">Total Collected</p><p className="text-2xl font-black text-emerald-700">₹{paid.toLocaleString()}</p>
        </div>
        <div className="glass rounded-2xl p-5 border border-slate-200/80 shadow-sm">
          <p className="text-slate-600 text-sm font-semibold">Records</p><p className="text-2xl font-black text-slate-900">{fees.length}</p>
        </div>
      </div>

      <div className="glass rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-slate-100/80 border-b border-slate-200">
            <tr>{['Student','Type','Amount','Due Date','Status','Actions'].map(h=>(
              <th key={h} className="text-left px-4 py-3 text-slate-700 font-bold text-xs capitalize">{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {fees.map(f => (
              <tr key={f.id} className="table-row">
                <td className="px-4 py-3"><p className="text-slate-900 font-semibold">{f.studentName}</p><p className="text-slate-500 text-xs">{f.rollNumber}</p></td>
                <td className="px-4 py-3 text-slate-700 font-medium">{f.feeType}</td>
                <td className="px-4 py-3 text-slate-900 font-bold">₹{f.amount.toLocaleString()}</td>
                <td className="px-4 py-3 text-slate-600 font-medium">{f.dueDate ? format(new Date(f.dueDate),'dd MMM yyyy') : '—'}</td>
                <td className="px-4 py-3"><Badge status={f.status} /></td>
                <td className="px-4 py-3 flex gap-2">
                  {f.status === 'PENDING' && <button onClick={() => handlePay(f.id)} className="btn-primary text-xs py-1.5 px-3 flex items-center gap-1"><CreditCard size={12}/> Mark Paid</button>}
                  <button onClick={() => handleDelete(f.id)} className="btn-danger text-xs py-1.5 px-3"><Trash2 size={12}/></button>
                </td>
              </tr>
            ))}
            {fees.length === 0 && <tr><td colSpan={6} className="text-center text-slate-500 py-12">No fees</td></tr>}
          </tbody>
        </table>
      </div>

      <Modal isOpen={modal} onClose={() => setModal(false)} title="Create Fee">
        <div className="space-y-4">
          <div><label className="block text-xs font-medium text-slate-400 mb-1">Student</label>
            <select className="input-field text-sm" value={form.studentId} onChange={set('studentId')}>
              <option value="">Select student</option>
              {students.map(s=><option key={s.id} value={s.id}>{s.name} ({s.rollNumber})</option>)}
            </select></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-xs font-medium text-slate-400 mb-1">Fee Type</label>
              <select className="input-field text-sm" value={form.feeType} onChange={set('feeType')}>
                {['Tuition Fee','Library Fee','Lab Fee','Exam Fee','Hostel Fee','Other'].map(t=><option key={t}>{t}</option>)}
              </select></div>
            <div><label className="block text-xs font-medium text-slate-400 mb-1">Amount (₹)</label><input type="number" className="input-field text-sm" value={form.amount} onChange={set('amount')} /></div>
          </div>
          <div><label className="block text-xs font-medium text-slate-400 mb-1">Due Date</label><input type="date" className="input-field text-sm" value={form.dueDate} onChange={set('dueDate')} /></div>
          <div><label className="block text-xs font-medium text-slate-400 mb-1">Description</label><input className="input-field text-sm" value={form.description} onChange={set('description')} /></div>
          <div className="flex gap-3 pt-2">
            <button onClick={() => setModal(false)} className="btn-secondary flex-1">Cancel</button>
            <button onClick={handleCreate} className="btn-primary flex-1">Create</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
