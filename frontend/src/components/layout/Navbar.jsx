import { Bell, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Navbar({ title }) {
  const { user } = useAuth();

  return (
    <header className="h-16 glass-dark border-b border-slate-200/80 flex items-center justify-between px-6 sticky top-0 z-10 shadow-sm">
      <h1 className="text-lg font-bold text-slate-800">{title}</h1>
      <div className="flex items-center gap-3">
        <div className="relative hidden sm:block">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 z-10 pointer-events-none" />
          <input
            type="text"
            placeholder="Search..."
            className="input-field !pl-9 pr-4 py-1.5 w-48 text-xs font-semibold text-slate-900"
          />
        </div>
        <button className="relative w-9 h-9 rounded-xl bg-white/80 border border-slate-200 flex items-center justify-center text-slate-600 hover:text-primary-600 hover:border-primary-400 transition-colors shadow-sm">
          <Bell size= {17} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary-600 rounded-full" />
        </button>
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-accent-purple flex items-center justify-center text-white font-bold text-sm cursor-pointer shadow-sm">
          {user?.name?.charAt(0)?.toUpperCase() || 'U'}
        </div>
      </div>
    </header>
  );
}
