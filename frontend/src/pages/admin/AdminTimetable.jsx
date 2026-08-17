import { useEffect, useState } from 'react';
import { getAllTimetable, getAllCourses, createTimetableEntry, deleteTimetableEntry } from '../../api';
import { LoadingSpinner, PageHeader, Modal } from '../../components/common/UIComponents';
import toast from 'react-hot-toast';
import { Plus, Trash2 } from 'lucide-react';

const DAYS = ['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY'];
const empty = { courseId:'', dayOfWeek:'MONDAY', startTime:'09:00', endTime:'10:00', room:'', department:'', semester:'' };

export default function AdminTimetable() {
  const [timetable, setTimetable] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(empty);

  useEffect(() => {
    Promise.all([getAllTimetable(), getAllCourses()])
      .then(([t,c]) => { setTimetable(t.data.data||[]); setCourses(c.data.data||[]); })
      .finally(() => setLoading(false));
  }, []);

  const reload = () => getAllTimetable().then(r => setTimetable(r.data.data||[]));
  const set = k => e => setForm({...form, [k]: e.target.value});

  const handleSave = async () => {
    try {
      await createTimetableEntry({...form, courseId: Number(form.courseId)});
      await reload(); setModal(false); toast.success('Entry added');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleDelete = async (id) => {
    try { await deleteTimetableEntry(id); await reload(); toast.success('Deleted'); }
    catch { toast.error('Failed'); }
  };

  if (loading) return <LoadingSpinner />;

  const grouped = DAYS.reduce((acc,d) => { acc[d] = timetable.filter(t => t.dayOfWeek === d).sort((a,b) => a.startTime?.localeCompare(b.startTime)); return acc; }, {});

  return (
    <div className="space-y-6">
      <PageHeader title="Timetable" subtitle={`${timetable.length} entries`}
        action={<button onClick={() => { setForm(empty); setModal(true); }} className="btn-primary flex items-center gap-2"><Plus size={16}/> Add Entry</button>}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {DAYS.map(day => (
          <div key={day} className="glass rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm">
            <div className="px-4 py-3 bg-slate-100/80 border-b border-slate-200">
              <h3 className="text-slate-800 font-bold text-sm capitalize">{day.charAt(0)+day.slice(1).toLowerCase()}</h3>
            </div>
            <div className="p-3 space-y-2">
              {grouped[day].map(t => (
                <div key={t.id} className="flex items-center gap-3 p-3 bg-white/80 rounded-xl border border-slate-200 shadow-sm">
                  <div className="text-xs text-slate-600 font-bold w-16 flex-shrink-0">{t.startTime?.slice(0,5)}-{t.endTime?.slice(0,5)}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-slate-900 text-xs font-bold truncate">{t.courseName}</p>
                    <p className="text-slate-600 text-xs font-medium">📍{t.room}</p>
                  </div>
                  <button onClick={() => handleDelete(t.id)} className="text-slate-400 hover:text-red-600 transition-colors"><Trash2 size={14}/></button>
                </div>
              ))}
              {grouped[day].length === 0 && <p className="text-slate-500 text-xs text-center py-4 font-medium">No classes</p>}
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={modal} onClose={() => setModal(false)} title="Add Timetable Entry">
        <div className="space-y-4">
          <div><label className="block text-xs font-medium text-slate-400 mb-1">Course</label>
            <select className="input-field text-sm" value={form.courseId} onChange={set('courseId')}>
              <option value="">Select course</option>
              {courses.map(c=><option key={c.id} value={c.id}>{c.name} ({c.code})</option>)}
            </select></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-xs font-medium text-slate-400 mb-1">Day</label>
              <select className="input-field text-sm" value={form.dayOfWeek} onChange={set('dayOfWeek')}>
                {DAYS.map(d=><option key={d}>{d}</option>)}
              </select></div>
            <div><label className="block text-xs font-medium text-slate-400 mb-1">Room</label><input className="input-field text-sm" value={form.room} onChange={set('room')} /></div>
            <div><label className="block text-xs font-medium text-slate-400 mb-1">Start Time</label><input type="time" className="input-field text-sm" value={form.startTime} onChange={set('startTime')} /></div>
            <div><label className="block text-xs font-medium text-slate-400 mb-1">End Time</label><input type="time" className="input-field text-sm" value={form.endTime} onChange={set('endTime')} /></div>
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={() => setModal(false)} className="btn-secondary flex-1">Cancel</button>
            <button onClick={handleSave} className="btn-primary flex-1">Add Entry</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
