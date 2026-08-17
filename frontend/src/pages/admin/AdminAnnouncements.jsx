import { useEffect, useState } from 'react';
import { getAnnouncements, createAnnouncement, updateAnnouncement, deleteAnnouncement } from '../../api';
import { LoadingSpinner, PageHeader, Modal } from '../../components/common/UIComponents';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Pin } from 'lucide-react';
import { format } from 'date-fns';

const empty = { title:'', content:'', targetRole:'', pinned:false };

export default function AdminAnnouncements() {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'create' | {id,...}
  const [form, setForm] = useState(empty);

  useEffect(() => { getAnnouncements(true).then(r => setNotices(r.data.data||[])).finally(() => setLoading(false)); }, []);
  const reload = () => getAnnouncements(true).then(r => setNotices(r.data.data||[]));
  const set = k => e => setForm({...form, [k]: e.target.value});

  const handleSave = async () => {
    try {
      if (modal === 'create') await createAnnouncement(form);
      else await updateAnnouncement(modal.id, form);
      await reload(); setModal(null); toast.success(modal === 'create' ? 'Posted' : 'Updated');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete announcement?')) return;
    try { await deleteAnnouncement(id); await reload(); toast.success('Deleted'); }
    catch { toast.error('Failed'); }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <PageHeader title="Announcements" subtitle={`${notices.length} notices`}
        action={<button onClick={() => { setForm(empty); setModal('create'); }} className="btn-primary flex items-center gap-2"><Plus size={16}/> Post Notice</button>}
      />
      <div className="space-y-3">
        {notices.map(n => (
          <div key={n.id} className={`glass rounded-2xl p-5 border transition-all shadow-sm ${n.pinned ? 'border-primary-500/50 bg-primary-50/20' : 'border-slate-200/80'}`}>
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  {n.pinned && <Pin size={14} className="text-primary-600" />}
                  <h3 className="text-slate-900 font-bold">{n.title}</h3>
                  {n.pinned && <span className="badge-purple">Pinned</span>}
                  {n.targetRole && <span className="badge-info text-xs">{n.targetRole}</span>}
                </div>
                <p className="text-slate-700 text-sm font-medium">{n.content}</p>
                <p className="text-slate-500 text-xs mt-2 font-medium">{n.createdAt ? format(new Date(n.createdAt),'dd MMM yyyy, hh:mm a') : ''} · {n.postedByName}</p>
              </div>
              <div className="flex gap-1 flex-shrink-0">
                <button onClick={() => { setForm({title:n.title, content:n.content, targetRole:n.targetRole||'', pinned:n.pinned}); setModal(n); }}
                  className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-primary-100 text-slate-600 hover:text-primary-700 flex items-center justify-center transition-colors shadow-sm"><Pencil size={14}/></button>
                <button onClick={() => handleDelete(n.id)}
                  className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-red-100 text-slate-600 hover:text-red-700 flex items-center justify-center transition-colors shadow-sm"><Trash2 size={14}/></button>
              </div>
            </div>
          </div>
        ))}
        {notices.length === 0 && <div className="text-center text-slate-500 py-16">No announcements yet</div>}
      </div>

      <Modal isOpen={!!modal} onClose={() => setModal(null)} title={modal === 'create' ? 'Post Announcement' : 'Edit Announcement'}>
        <div className="space-y-4">
          <div><label className="block text-xs font-medium text-slate-400 mb-1">Title</label><input className="input-field text-sm" value={form.title} onChange={set('title')} /></div>
          <div><label className="block text-xs font-medium text-slate-400 mb-1">Content</label><textarea className="input-field text-sm h-24 resize-none" value={form.content} onChange={set('content')} /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-xs font-medium text-slate-400 mb-1">Target Audience</label>
              <select className="input-field text-sm" value={form.targetRole} onChange={set('targetRole')}>
                <option value="">All</option><option value="STUDENT">Students</option><option value="ADMIN">Admin</option>
              </select></div>
            <div className="flex items-end gap-2 pb-0.5">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 rounded" checked={form.pinned} onChange={e => setForm({...form, pinned: e.target.checked})} />
                <span className="text-slate-300 text-sm">Pin this notice</span>
              </label>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={() => setModal(null)} className="btn-secondary flex-1">Cancel</button>
            <button onClick={handleSave} className="btn-primary flex-1">{modal === 'create' ? 'Post' : 'Update'}</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
