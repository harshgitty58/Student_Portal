import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { register as registerApi } from '../../api';
import toast from 'react-hot-toast';
import { School, UserPlus } from 'lucide-react';

export default function RegisterPage() {
  const [form, setForm] = useState({
    name: '', email: '', password: '', role: 'STUDENT',
    rollNumber: '', department: '', year: 1, semester: 1, gender: '', phone: '',
  });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await registerApi(form);
      login(res.data.data);
      toast.success('Account created!');
      navigate(res.data.data.role === 'ADMIN' ? '/admin' : '/student');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      <div className="w-full max-w-lg relative z-10">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-600 to-accent-purple shadow-md mb-3">
            <School size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-black text-slate-900">Create Account</h1>
          <p className="text-slate-600 font-medium text-sm mt-1">Join the student portal</p>
        </div>

        <div className="glass rounded-2xl p-8 border border-slate-200/80 shadow-lg">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-sm font-medium text-slate-300 mb-1">Full Name</label>
                <input id="name" className="input-field" placeholder="John Doe" required value={form.name} onChange={set('name')} />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-slate-300 mb-1">Email</label>
                <input id="reg-email" type="email" className="input-field" placeholder="john@example.com" required value={form.email} onChange={set('email')} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Password</label>
                <input id="reg-password" type="password" className="input-field" placeholder="Min 6 chars" required value={form.password} onChange={set('password')} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Role</label>
                <select id="role" className="input-field" value={form.role} onChange={set('role')}>
                  <option value="STUDENT">Student</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>

              {form.role === 'STUDENT' && <>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Roll Number</label>
                  <input id="roll" className="input-field" placeholder="CS2024001" value={form.rollNumber} onChange={set('rollNumber')} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Department</label>
                  <input id="dept" className="input-field" placeholder="Computer Science" value={form.department} onChange={set('department')} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Year</label>
                  <select id="year" className="input-field" value={form.year} onChange={set('year')}>
                    {[1,2,3,4].map(y => <option key={y} value={y}>Year {y}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Semester</label>
                  <select id="sem" className="input-field" value={form.semester} onChange={set('semester')}>
                    {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Phone</label>
                  <input id="phone" className="input-field" placeholder="9876543210" value={form.phone} onChange={set('phone')} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Gender</label>
                  <select id="gender" className="input-field" value={form.gender} onChange={set('gender')}>
                    <option value="">Select</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </>}
            </div>

            <button id="register-btn" type="submit" disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3 mt-2">
              {loading
                ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                : <><UserPlus size={18} /> Create Account</>}
            </button>
          </form>

          <p className="text-center text-slate-400 text-sm mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-400 hover:text-primary-300 font-medium">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
