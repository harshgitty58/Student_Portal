import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { login as loginApi } from '../../api';
import toast from 'react-hot-toast';
import { School, Eye, EyeOff, LogIn } from 'lucide-react';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await loginApi(form);
      login(res.data.data);
      toast.success(`Welcome back, ${res.data.data.name}!`);
      navigate(res.data.data.role === 'ADMIN' ? '/admin' : '/student');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-600 to-accent-purple shadow-md mb-4">
            <School size={32} className="text-white" />
          </div>
          <h1 className="text-3xl font-black text-slate-900">Student Portal</h1>
          <p className="text-slate-600 font-medium mt-1">Sign in to continue</p>
        </div>

        <div className="glass rounded-2xl p-8 border border-slate-200/80 shadow-lg">
          {/* Quick login hints */}
          <div className="grid grid-cols-2 gap-2 mb-6">
            <button onClick={() => setForm({ email: 'admin@portal.com', password: 'admin123' })}
              className="text-xs bg-primary-100 hover:bg-primary-200 text-primary-800 font-bold rounded-lg py-2 px-3 border border-primary-200 transition-colors shadow-sm">
              Use Admin Demo
            </button>
            <button onClick={() => setForm({ email: 'harsh@portal.com', password: 'student123' })}
              className="text-xs bg-white/80 hover:bg-white text-slate-700 font-bold rounded-lg py-2 px-3 border border-slate-300 transition-colors shadow-sm">
              Use Student Demo
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Email</label>
              <input
                id="email" type="email" required
                className="input-field" placeholder="you@portal.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <input
                  id="password" type={showPwd ? 'text' : 'password'} required
                  className="input-field pr-10" placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
                <button type="button" onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white">
                  {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3 mt-2">
              {loading
                ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                : <><LogIn size={18} /> Sign In</>}
            </button>
          </form>

          <p className="text-center text-slate-400 text-sm mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary-400 hover:text-primary-300 font-medium">Register</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
