import { useEffect, useState } from 'react';
import { getMyStudentProfile, updateMe, updateStudent } from '../../api';
import { LoadingSpinner, PageHeader } from '../../components/common/UIComponents';
import toast from 'react-hot-toast';
import { Save, User } from 'lucide-react';

export default function StudentProfile() {
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getMyStudentProfile()
      .then(r => { setProfile(r.data.data); setForm(r.data.data); })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await Promise.all([
        updateMe({ name: form.name, phone: form.phone, address: form.address }),
        updateStudent(profile.id, { department: form.department, year: form.year, semester: form.semester, gender: form.gender }),
      ]);
      setProfile(form);
      setEditing(false);
      toast.success('Profile updated!');
    } catch { toast.error('Failed to update'); }
    finally { setSaving(false); }
  };

  if (loading) return <LoadingSpinner />;

  const field = (label, key, type = 'text', readOnly = false) => (
    <div>
      <label className="block text-xs font-medium text-slate-400 mb-1">{label}</label>
      <input
        type={type}
        className="input-field text-sm"
        value={form[key] || ''}
        onChange={e => setForm({ ...form, [key]: e.target.value })}
        disabled={!editing || readOnly}
        readOnly={readOnly}
      />
    </div>
  );

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="My Profile"
        subtitle="View and edit your personal information"
        action={editing
          ? <div className="flex gap-2">
              <button onClick={() => { setEditing(false); setForm(profile); }} className="btn-secondary">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
                {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save size={16} />}
                Save
              </button>
            </div>
          : <button id="edit-profile" onClick={() => setEditing(true)} className="btn-primary flex items-center gap-2"><User size={16} /> Edit Profile</button>
        }
      />

      {/* Avatar card */}
      <div className="glass rounded-2xl p-6 border border-slate-200/80 flex items-center gap-5 shadow-sm">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-purple flex items-center justify-center text-3xl font-bold text-white flex-shrink-0 shadow-md">
          {profile?.name?.charAt(0).toUpperCase()}
        </div>
        <div>
          <h3 className="text-xl font-black text-slate-900">{profile?.name}</h3>
          <p className="text-slate-600 text-sm font-medium">{profile?.email}</p>
          <div className="flex gap-2 mt-2">
            <span className="badge-info">{profile?.rollNumber}</span>
            <span className="badge-purple">{profile?.department}</span>
            <span className="badge-default">Year {profile?.year} · Sem {profile?.semester}</span>
          </div>
        </div>
      </div>

      {/* Fields */}
      <div className="glass rounded-2xl p-6 border border-slate-200/80 space-y-4 shadow-sm">
        <h4 className="text-slate-900 font-bold border-b border-slate-200 pb-3">Personal Information</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {field('Full Name', 'name')}
          {field('Email', 'email', 'email', true)}
          {field('Phone', 'phone')}
          {field('Roll Number', 'rollNumber', 'text', true)}
          {field('Department', 'department')}
          {field('Gender', 'gender')}
        </div>
        {field('Address', 'address')}
      </div>

      <div className="glass rounded-2xl p-6 border border-slate-200/80 space-y-4 shadow-sm">
        <h4 className="text-slate-900 font-bold border-b border-slate-200 pb-3">Academic Info</h4>
        <div className="grid grid-cols-3 gap-4">
          {field('Year', 'year', 'number')}
          {field('Semester', 'semester', 'number')}
          {field('CGPA', 'cgpa', 'number', true)}
        </div>
      </div>
    </div>
  );
}
