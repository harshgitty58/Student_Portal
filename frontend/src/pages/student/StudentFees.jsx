import { useEffect, useState } from 'react';
import { getMyFees, payFee } from '../../api';
import { LoadingSpinner, PageHeader, Badge, Modal } from '../../components/common/UIComponents';
import toast from 'react-hot-toast';
import { CreditCard, CheckCircle } from 'lucide-react';
import { format } from 'date-fns';

export default function StudentFees() {
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payModal, setPayModal] = useState(null);
  const [method, setMethod] = useState('UPI');
  const [paying, setPaying] = useState(false);

  useEffect(() => { getMyFees().then(r => setFees(r.data.data || [])).finally(() => setLoading(false)); }, []);

  const totalPending = fees.filter(f => f.status === 'PENDING').reduce((s, f) => s + f.amount, 0);
  const totalPaid = fees.filter(f => f.status === 'PAID').reduce((s, f) => s + f.amount, 0);

  const handlePay = async () => {
    setPaying(true);
    try {
      await payFee(payModal.id, method);
      const r = await getMyFees();
      setFees(r.data.data || []);
      setPayModal(null);
      toast.success('Payment successful! 🎉');
    } catch (err) { toast.error(err.response?.data?.message || 'Payment failed'); }
    finally { setPaying(false); }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <PageHeader title="Fee Management" subtitle="Track and pay your fees" />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass rounded-2xl p-5 border border-amber-500/30 bg-gradient-to-br from-amber-500/10 to-transparent">
          <p className="text-slate-400 text-sm">Pending</p>
          <p className="text-3xl font-black text-amber-400">₹{totalPending.toLocaleString()}</p>
        </div>
        <div className="glass rounded-2xl p-5 border border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 to-transparent">
          <p className="text-slate-400 text-sm">Paid</p>
          <p className="text-3xl font-black text-emerald-400">₹{totalPaid.toLocaleString()}</p>
        </div>
        <div className="glass rounded-2xl p-5 border border-slate-200/80 shadow-sm">
          <p className="text-slate-600 text-sm font-semibold">Total Records</p>
          <p className="text-3xl font-black text-slate-900">{fees.length}</p>
        </div>
      </div>

      <div className="glass rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-slate-100/80 border-b border-slate-200">
            <tr>{['Type','Description','Amount','Due Date','Status','Action'].map(h=>(
              <th key={h} className="text-left px-4 py-3 text-slate-700 font-bold text-xs capitalize">{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {fees.map(f => (
              <tr key={f.id} className="table-row">
                <td className="px-4 py-3 text-slate-900 font-semibold">{f.feeType}</td>
                <td className="px-4 py-3 text-slate-600 font-medium">{f.description || '—'}</td>
                <td className="px-4 py-3 text-slate-900 font-bold">₹{f.amount.toLocaleString()}</td>
                <td className="px-4 py-3 text-slate-600 font-medium">{f.dueDate ? format(new Date(f.dueDate), 'dd MMM yyyy') : '—'}</td>
                <td className="px-4 py-3"><Badge status={f.status} /></td>
                <td className="px-4 py-3">
                  {f.status === 'PENDING' ? (
                    <button onClick={() => setPayModal(f)} className="btn-primary text-xs py-1.5 px-3 flex items-center gap-1">
                      <CreditCard size={12} /> Pay Now
                    </button>
                  ) : (
                    <span className="text-emerald-700 text-xs font-bold flex items-center gap-1"><CheckCircle size={12} /> Paid</span>
                  )}
                </td>
              </tr>
            ))}
            {fees.length === 0 && <tr><td colSpan={6} className="text-center text-slate-500 py-12 font-medium">No fees found</td></tr>}
          </tbody>
        </table>
      </div>

      <Modal isOpen={!!payModal} onClose={() => setPayModal(null)} title="Pay Fee">
        <div className="space-y-4">
          <div className="p-4 bg-dark-800 rounded-xl">
            <p className="text-slate-400 text-sm">{payModal?.feeType}</p>
            <p className="text-3xl font-black text-white mt-1">₹{payModal?.amount?.toLocaleString()}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Payment Method</label>
            <select className="input-field" value={method} onChange={e => setMethod(e.target.value)}>
              {['UPI','Net Banking','Credit Card','Debit Card','Cash'].map(m => <option key={m}>{m}</option>)}
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={() => setPayModal(null)} className="btn-secondary flex-1">Cancel</button>
            <button onClick={handlePay} disabled={paying} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {paying ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <CreditCard size={16} />}
              Confirm Payment
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
