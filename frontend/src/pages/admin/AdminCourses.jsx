import { useEffect, useState } from 'react';
import { getAllCourses, createCourse, updateCourse, deleteCourse } from '../../api';
import { LoadingSpinner, PageHeader, Modal } from '../../components/common/UIComponents';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2 } from 'lucide-react';

const empty = { code:'', name:'', credits:3, department:'', instructor:'', description:'', maxStudents:60, semester:'' };

export default function AdminCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'create' | {id,...}
  const [form, setForm] = useState(empty);

  useEffect(() => { getAllCourses().then(r => setCourses(r.data.data || [])).finally(() => setLoading(false)); }, []);
  const reload = () => getAllCourses().then(r => setCourses(r.data.data || []));
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const handleSave = async () => {
    try {
      if (modal === 'create') await createCourse(form);
      else await updateCourse(modal.id, form);
      await reload();
      setModal(null);
      toast.success(modal === 'create' ? 'Course created' : 'Course updated');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this course?')) return;
    try { await deleteCourse(id); await reload(); toast.success('Deleted'); }
    catch { toast.error('Failed'); }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <PageHeader title="Courses" subtitle={`${courses.length} courses`}
        action={<button id="add-course" onClick={() => { setForm(empty); setModal('create'); }} className="btn-primary flex items-center gap-2"><Plus size={16} /> Add Course</button>}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {courses.map(c => (
          <div key={c.id} className="glass rounded-2xl p-5 border border-slate-200/80 hover:border-primary-500/50 transition-all shadow-sm">
            <div className="flex items-start justify-between mb-2">
              <span className="badge-info">{c.code}</span>
              <div className="flex gap-1">
                <button onClick={() => { setForm(c); setModal(c); }} className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-primary-100 text-slate-600 hover:text-primary-700 flex items-center justify-center transition-colors shadow-sm"><Pencil size={13} /></button>
                <button onClick={() => handleDelete(c.id)} className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-red-100 text-slate-600 hover:text-red-700 flex items-center justify-center transition-colors shadow-sm"><Trash2 size={13} /></button>
              </div>
            </div>
            <h3 className="text-slate-900 font-bold text-sm">{c.name}</h3>
            <p className="text-slate-600 font-medium text-xs mt-1">{c.department} · {c.semester}</p>
            <p className="text-slate-500 text-xs mt-0.5 font-medium">👨‍🏫 {c.instructor}</p>
            <div className="flex justify-between text-xs text-slate-600 font-medium mt-3 pt-3 border-t border-slate-200">
              <span>{c.credits} credits</span>
              <span>{c.enrolledCount}/{c.maxStudents} students</span>
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={!!modal} onClose={() => setModal(null)} title={modal === 'create' ? 'Add Course' : 'Edit Course'}>
        <div className="grid grid-cols-2 gap-4">
          {[['Code','code'],['Name','name'],['Department','department'],['Instructor','instructor'],['Semester','semester']].map(([l,k]) => (
            <div key={k} className={k === 'name' || k === 'instructor' ? 'col-span-2' : ''}>
              <label className="block text-xs font-medium text-slate-400 mb-1">{l}</label>
              <input className="input-field text-sm" value={form[k]||''} onChange={set(k)} />
            </div>
          ))}
          <div><label className="block text-xs font-medium text-slate-400 mb-1">Credits</label><input type="number" className="input-field text-sm" value={form.credits} onChange={set('credits')} /></div>
          <div><label className="block text-xs font-medium text-slate-400 mb-1">Max Students</label><input type="number" className="input-field text-sm" value={form.maxStudents} onChange={set('maxStudents')} /></div>
          <div className="col-span-2"><label className="block text-xs font-medium text-slate-400 mb-1">Description</label><textarea className="input-field text-sm h-16 resize-none" value={form.description||''} onChange={set('description')} /></div>
        </div>
        <div className="flex gap-3 mt-5">
          <button onClick={() => setModal(null)} className="btn-secondary flex-1">Cancel</button>
          <button onClick={handleSave} className="btn-primary flex-1">Save</button>
        </div>
      </Modal>
    </div>
  );
}
