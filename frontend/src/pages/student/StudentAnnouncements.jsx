import { useEffect, useState } from 'react';
import { getAnnouncements } from '../../api';
import { LoadingSpinner, PageHeader } from '../../components/common/UIComponents';
import { format } from 'date-fns';
import { Pin, Megaphone } from 'lucide-react';

export default function StudentAnnouncements() {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { getAnnouncements().then(r => setNotices(r.data.data || [])).finally(() => setLoading(false)); }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <PageHeader title="Announcements" subtitle={`${notices.length} notice${notices.length !== 1 ? 's' : ''}`} />
      <div className="space-y-4">
        {notices.map(n => (
          <div key={n.id} className={`glass rounded-2xl p-6 border transition-all hover:border-primary-500/40 shadow-sm ${n.pinned ? 'border-primary-500/50 bg-primary-50/20' : 'border-slate-200/80'}`}>
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3 flex-1">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm ${n.pinned ? 'bg-primary-100 text-primary-700' : 'bg-slate-100 text-slate-600'}`}>
                  {n.pinned ? <Pin size={18} /> : <Megaphone size={18} />}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-slate-900 font-bold">{n.title}</h3>
                    {n.pinned && <span className="badge-purple">Pinned</span>}
                    {n.targetRole && <span className="badge-info text-xs">{n.targetRole}</span>}
                  </div>
                  <p className="text-slate-700 text-sm mt-2 leading-relaxed font-medium">{n.content}</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4 mt-4 pt-4 border-t border-slate-200/80 text-xs text-slate-500 font-medium">
              <span>Posted by {n.postedByName}</span>
              <span>·</span>
              <span>{n.createdAt ? format(new Date(n.createdAt), 'dd MMM yyyy, hh:mm a') : ''}</span>
            </div>
          </div>
        ))}
        {notices.length === 0 && (
          <div className="text-center text-slate-500 py-20">
            <Megaphone size={48} className="mx-auto mb-3 opacity-20" />
            <p>No announcements yet</p>
          </div>
        )}
      </div>
    </div>
  );
}
