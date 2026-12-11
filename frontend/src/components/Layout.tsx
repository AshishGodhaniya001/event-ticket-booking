import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useToast } from './ui/ToastProvider';
import {
  CalendarIcon,
  CloseIcon,
  LogoutIcon,
  MenuIcon,
  ShieldIcon,
  TicketIcon,
} from './ui/icons';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `nav-link ${isActive ? 'nav-link-active' : ''}`;

export function Layout() {
  const { user, isAdmin, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    toast.info('Signed out', 'See you at the next event.');
    navigate('/login', { replace: true });
  };

  const initials = user?.email.slice(0, 1).toUpperCase() ?? '?';

  return (
    <div className="flex min-h-screen flex-col bg-mesh-light">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-xl focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink-900 focus:shadow-lift"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-40 border-b border-white/10 bg-ink-900/95 text-white shadow-lg shadow-ink-950/20 backdrop-blur">
        <div className="shell flex h-16 items-center justify-between gap-4 sm:h-20">
          <Link
            to="/"
            className="group flex items-center gap-2.5 rounded-lg focus-visible:ring-offset-ink-900"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-coral-500 shadow-glow transition group-hover:scale-105">
              <TicketIcon className="h-5 w-5 text-white" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight">
              Eventide
              <span className="ml-1.5 hidden rounded-full bg-white/10 px-2 py-0.5 align-middle text-[10px] font-semibold uppercase tracking-widest text-brand-200 sm:inline">
                tickets
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
            <NavLink to="/" end className={navLinkClass}>
              Events
            </NavLink>
            <NavLink to="/bookings" className={navLinkClass}>
              My bookings
            </NavLink>
            {isAdmin ? (
              <NavLink to="/admin" className={navLinkClass}>
                <span className="flex items-center gap-1.5">
                  <ShieldIcon className="h-4 w-4" />
                  Admin
                </span>
              </NavLink>
            ) : null}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <div className="flex min-w-0 items-center gap-2 rounded-full border border-white/10 bg-white/5 py-1 pl-1 pr-3">
              <span
                aria-hidden="true"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-coral-400 text-xs font-bold text-ink-950"
              >
                {initials}
              </span>
              {isAdmin ? (
                <ShieldIcon className="h-3.5 w-3.5 text-brand-300" />
              ) : (
                <CalendarIcon className="h-3.5 w-3.5 text-brand-300" />
              )}
              <span className="max-w-[13rem] truncate text-xs font-medium text-slate-200">
                {user?.email}
              </span>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="btn-ghost text-slate-300 hover:bg-white/10 hover:text-white focus-visible:ring-offset-ink-900"
            >
              <LogoutIcon className="h-4 w-4" />
              Sign out
            </button>
          </div>

          <button
            ref={menuButtonRef}
            type="button"
            className="rounded-xl p-2 text-slate-200 transition hover:bg-white/10 md:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>

        {menuOpen ? (
          <div id="mobile-menu" className="border-t border-white/10 bg-ink-900 px-4 pb-5 pt-3 md:hidden">
            <div className="mb-3 flex items-center gap-2 rounded-xl bg-white/5 px-3 py-2.5">
              <span
                aria-hidden="true"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-coral-400 text-xs font-bold text-ink-950"
              >
                {initials}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{user?.email}</p>
                <p className="text-[11px] uppercase tracking-widest text-brand-300">
                  {isAdmin ? 'Administrator' : 'Attendee'}
                </p>
              </div>
            </div>
            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              <NavLink to="/" end className={navLinkClass}>
                Events
              </NavLink>
              <NavLink to="/bookings" className={navLinkClass}>
                My bookings
              </NavLink>
              {isAdmin ? (
                <NavLink to="/admin" className={navLinkClass}>
                  Admin console
                </NavLink>
              ) : null}
            </nav>
            <button
              type="button"
              onClick={handleLogout}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 px-3 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
            >
              <LogoutIcon className="h-4 w-4" />
              Sign out
            </button>
          </div>
        ) : null}
      </header>

      <main id="main-content" className="flex-1 pb-16 pt-8 sm:pt-10">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white/70">
        <div className="shell flex flex-col items-center justify-between gap-3 py-6 text-center text-xs text-slate-500 sm:flex-row sm:text-left">
          <p>
            <span className="font-semibold text-ink-800">Eventide</span> · Find your next great
            night out.
          </p>
          <p>Concerts · Conferences · Sports · Theatre</p>
        </div>
      </footer>
    </div>
  );
}
