export function StatCard({ icon: Icon, label, value, color = 'indigo', sub }) {
  const colors = {
    indigo: 'from-indigo-500/10 to-indigo-600/5 border-indigo-200 text-indigo-700',
    green:  'from-emerald-500/10 to-emerald-600/5 border-emerald-200 text-emerald-700',
    amber:  'from-amber-500/10 to-amber-600/5 border-amber-200 text-amber-700',
    red:    'from-red-500/10 to-red-600/5 border-red-200 text-red-700',
    purple: 'from-purple-500/10 to-purple-600/5 border-purple-200 text-purple-700',
    cyan:   'from-cyan-500/10 to-cyan-600/5 border-cyan-200 text-cyan-700',
  };

  return (
    <div className={`glass rounded-2xl p-5 border bg-gradient-to-br ${colors[color]} hover:scale-[1.02] transition-all duration-300 shadow-sm`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-slate-600 text-sm font-semibold">{label}</p>
          <p className="text-3xl font-extrabold text-slate-900 mt-1">{value ?? '—'}</p>
          {sub && <p className="text-slate-500 text-xs mt-1 font-medium">{sub}</p>}
        </div>
        <div className={`w-12 h-12 rounded-xl bg-white/80 shadow-sm border border-slate-200 flex items-center justify-center`}>
          <Icon size={24} />
        </div>
      </div>
    </div>
  );
}

export function Badge({ status }) {
  const map = {
    ACTIVE: 'badge-success', PRESENT: 'badge-success', PAID: 'badge-success', GRADED: 'badge-success',
    PENDING: 'badge-warning', LATE: 'badge-warning',
    ABSENT: 'badge-danger', OVERDUE: 'badge-danger', DROPPED: 'badge-danger', CANCELLED: 'badge-danger', F: 'badge-danger',
    SUBMITTED: 'badge-info', EXCUSED: 'badge-purple',
    COMPLETED: 'badge-default',
    'A+': 'badge-success', A: 'badge-success',
    'B+': 'badge-info', B: 'badge-info',
    C: 'badge-warning', D: 'badge-warning',
  };
  const cls = map[status] || 'badge-default';
  return <span className={cls}>{status}</span>;
}

export function LoadingSpinner({ size = 'md' }) {
  const sizes = { sm: 'w-5 h-5', md: 'w-8 h-8', lg: 'w-12 h-12' };
  return (
    <div className="flex justify-center items-center py-12">
      <div className={`${sizes[size]} border-2 border-primary-600 border-t-transparent rounded-full animate-spin`} />
    </div>
  );
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="flex items-start justify-between mb-6">
      <div>
        <h2 className="text-2xl font-black text-slate-900">{title}</h2>
        {subtitle && <p className="text-slate-600 text-sm mt-1 font-medium">{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

export function EmptyState({ icon: Icon, message = 'No data found' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-slate-500">
      {Icon && <Icon size={48} className="mb-4 opacity-40" />}
      <p className="text-lg font-semibold">{message}</p>
    </div>
  );
}

export function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative glass-dark rounded-2xl p-6 w-full max-w-lg border border-slate-300 shadow-2xl animate-fade-in max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5 border-b border-slate-200 pb-3">
          <h3 className="text-lg font-bold text-slate-900">{title}</h3>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-900 transition-colors text-2xl leading-none">&times;</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function FormInput({ label, error, ...props }) {
  return (
    <div>
      {label && <label className="block text-sm font-semibold text-slate-700 mb-1.5">{label}</label>}
      <input className="input-field" {...props} />
      {error && <p className="text-red-600 text-xs mt-1 font-medium">{error}</p>}
    </div>
  );
}

export function FormSelect({ label, options, error, ...props }) {
  return (
    <div>
      {label && <label className="block text-sm font-semibold text-slate-700 mb-1.5">{label}</label>}
      <select className="input-field" {...props}>
        {options?.map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      {error && <p className="text-red-600 text-xs mt-1 font-medium">{error}</p>}
    </div>
  );
}
