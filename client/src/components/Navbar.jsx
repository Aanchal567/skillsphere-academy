import { useEffect, useRef, useState } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, LogOut, LayoutDashboard, ShieldCheck, ChevronDown } from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { initials } from '../utils/format';

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/courses', label: 'Courses' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    setOpen(false);
    setMenu(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const close = (e) => menuRef.current && !menuRef.current.contains(e.target) && setMenu(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const handleLogout = () => {
    logout();
    toast.success('You have been logged out.');
    navigate('/');
  };

  const linkClass = ({ isActive }) =>
    `relative rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
      isActive ? 'text-brand-700' : 'text-navy-700 hover:text-brand-700'
    }`;

  const dashPath = isAdmin ? '/admin' : '/dashboard';

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-all ${
        scrolled ? 'border-navy-100 bg-white/85 shadow-sm backdrop-blur-xl' : 'border-transparent bg-white'
      }`}
    >
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Logo />

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>
              {({ isActive }) => (
                <>
                  {l.label}
                  {isActive && <span className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-brand-600" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenu((m) => !m)}
                className="flex items-center gap-2 rounded-xl border border-navy-100 py-1.5 pl-1.5 pr-3 transition hover:border-brand-300"
                aria-haspopup="menu"
                aria-expanded={menu}
              >
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600 text-xs font-extrabold text-white">
                  {initials(user.name)}
                </span>
                <span className="max-w-[110px] truncate text-sm font-bold text-navy-900">{user.name.split(' ')[0]}</span>
                <ChevronDown className={`h-4 w-4 text-navy-400 transition ${menu ? 'rotate-180' : ''}`} />
              </button>
              {menu && (
                <div role="menu" className="absolute right-0 mt-2 w-56 animate-rise overflow-hidden rounded-2xl border border-navy-100 bg-white p-1.5 shadow-lift">
                  <div className="px-3 py-2">
                    <p className="truncate text-sm font-bold text-navy-900">{user.name}</p>
                    <p className="truncate text-xs text-navy-400">{user.email}</p>
                  </div>
                  <Link to={dashPath} role="menuitem" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-navy-700 hover:bg-navy-50">
                    {isAdmin ? <ShieldCheck className="h-4 w-4" /> : <LayoutDashboard className="h-4 w-4" />}
                    {isAdmin ? 'Admin dashboard' : 'My dashboard'}
                  </Link>
                  <button onClick={handleLogout} role="menuitem" className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50">
                    <LogOut className="h-4 w-4" /> Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className="btn-ghost">Login</Link>
              <Link to="/register" className="btn-primary">Sign Up</Link>
            </>
          )}
        </div>

        <button
          className="grid h-10 w-10 place-items-center rounded-xl border border-navy-100 md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="animate-rise border-t border-navy-100 bg-white md:hidden">
          <div className="container-x flex flex-col gap-1 py-4">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => `rounded-xl px-3 py-3 text-base font-bold ${isActive ? 'bg-brand-50 text-brand-700' : 'text-navy-800'}`}>
                {l.label}
              </NavLink>
            ))}
            <div className="mt-3 flex flex-col gap-2 border-t border-navy-100 pt-4">
              {user ? (
                <>
                  <Link to={dashPath} className="btn-primary">{isAdmin ? 'Admin dashboard' : 'My dashboard'}</Link>
                  <button onClick={handleLogout} className="btn-outline">Log out</button>
                </>
              ) : (
                <>
                  <Link to="/login" className="btn-outline">Login</Link>
                  <Link to="/register" className="btn-primary">Sign Up</Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
