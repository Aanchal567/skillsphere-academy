import { Link } from 'react-router-dom';

export default function Logo({ light = false, to = '/' }) {
  return (
    <Link to={to} className="group inline-flex items-center gap-2.5" aria-label="SkillSphere Academy home">
      <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-navy-950 shadow-sm transition-transform group-hover:rotate-6">
        <svg viewBox="0 0 64 64" className="h-6 w-6" aria-hidden="true">
          <circle cx="32" cy="32" r="17" fill="none" stroke="#8250f4" strokeWidth="6" />
          <path d="M22 36c6-12 14-12 20-8" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
          <circle cx="43" cy="22" r="4.5" fill="#bda6ff" />
        </svg>
      </span>
      <span className={`font-display text-lg font-extrabold leading-none tracking-tight ${light ? 'text-white' : 'text-navy-950'}`}>
        SkillSphere
        <span className={`block text-[10px] font-bold uppercase tracking-[.22em] ${light ? 'text-brand-300' : 'text-brand-600'}`}>Academy</span>
      </span>
    </Link>
  );
}
