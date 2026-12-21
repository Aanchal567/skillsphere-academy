import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import { LogOut, Home } from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { initials } from '../utils/format';

// Shared sidebar layout used by the student dashboard and the admin dashboard.
export default function DashboardShell({ items, label, dark = false }) {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const out = () => {
    logout();
    toast.success('You have been logged out.');
    navigate('/');
  };

  const link = ({ isActive }) =>
    `flex items-center gap-3 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-bold transition ${
      isActive
        ? dark ? 'bg-brand-600 text-white shadow-sm' : 'bg-brand-50 text-brand-700'
        : dark ? 'text-navy-300 hover:bg-navy-800 hover:text-white' : 'text-navy-600 hover:bg-navy-50'
    }`;

  return (
    <div className="min-h-screen bg-navy-50/60 lg:grid lg:grid-cols-[260px_1fr]">
      <aside className={`${dark ? 'bg-navy-950' : 'bg-white border-r border-navy-100'} lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col`}>
        <div className="flex items-center justify-between px-5 py-4 lg:py-6">
          <Logo light={dark} />
          <span className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider lg:hidden ${dark ? 'bg-brand-600 text-white' : 'bg-brand-50 text-brand-700'}`}>{label}</span>
        </div>
        <p className={`hidden px-6 pb-2 text-[11px] font-extrabold uppercase tracking-[.18em] lg:block ${dark ? 'text-navy-500' : 'text-navy-300'}`}>{label}</p>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:overflow-visible lg:pb-0" aria-label={`${label} navigation`}>
          {items.map(({ to, label: l, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={link}>
              <Icon className="h-4.5 w-4.5 h-[18px] w-[18px]" /> {l}
            </NavLink>
          ))}
        </nav>
        <div className={`hidden border-t p-4 lg:block ${dark ? 'border-navy-800' : 'border-navy-100'}`}>
          <div className="flex items-center gap-3 px-1">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-600 text-sm font-extrabold text-white">{initials(user?.name)}</span>
            <div className="min-w-0">
              <p className={`truncate text-sm font-bold ${dark ? 'text-white' : 'text-navy-900'}`}>{user?.name}</p>
              <p className={`truncate text-xs ${dark ? 'text-navy-400' : 'text-navy-400'}`}>{user?.email}</p>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Link to="/" className={`btn !px-3 !py-2 text-xs ${dark ? 'bg-navy-800 text-navy-200 hover:bg-navy-700' : 'btn-outline'}`}><Home className="h-3.5 w-3.5" /> Site</Link>
            <button onClick={out} className={`btn !px-3 !py-2 text-xs ${dark ? 'bg-navy-800 text-red-300 hover:bg-navy-700' : 'btn-outline !text-red-600'}`}><LogOut className="h-3.5 w-3.5" /> Logout</button>
          </div>
        </div>
      </aside>

      <main className="min-w-0 p-4 sm:p-6 lg:p-10">
        <Outlet />
        <div className="mt-8 flex gap-2 lg:hidden">
          <Link to="/" className="btn-outline flex-1"><Home className="h-4 w-4" /> Site</Link>
          <button onClick={out} className="btn-outline flex-1 !text-red-600"><LogOut className="h-4 w-4" /> Logout</button>
        </div>
      </main>
    </div>
  );
}

export function PageHeader({ title, text, action }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold sm:text-3xl">{title}</h1>
        {text && <p className="mt-1 text-sm text-navy-500">{text}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCard({ icon: Icon, label, value, tone = 'brand' }) {
  const tones = {
    brand: 'bg-brand-50 text-brand-600',
    green: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    navy: 'bg-navy-100 text-navy-700',
  };
  return (
    <div className="card flex items-center gap-4 p-5">
      <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${tones[tone]}`}><Icon className="h-6 w-6" /></span>
      <div className="min-w-0">
        <p className="text-xs font-bold uppercase tracking-wider text-navy-400">{label}</p>
        <p className="truncate font-display text-2xl font-extrabold text-navy-950">{value}</p>
      </div>
    </div>
  );
}
