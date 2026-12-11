import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { CalendarIcon, CheckIcon, SparklesIcon, TicketIcon } from './ui/icons';

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}

const highlights = [
  'Seats update live, so what you see is what you get.',
  'Cancel confirmed bookings anytime before the event starts.',
  'One account for concerts, conferences, sports and theatre.',
];

export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-ink-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden="true" className="absolute inset-0 bg-mesh-dark" />
        <div
          aria-hidden="true"
          className="absolute -bottom-24 -right-20 h-96 w-96 rounded-full border-[40px] border-white/5"
        />

        <Link
          to="/"
          className="relative z-10 flex items-center gap-3 rounded-lg focus-visible:ring-offset-ink-950"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-coral-500 shadow-glow">
            <TicketIcon className="h-6 w-6" />
          </span>
          <span className="font-display text-2xl font-bold">Eventide</span>
        </Link>

        <div className="relative z-10 max-w-md">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-brand-100">
            <SparklesIcon className="h-3.5 w-3.5 text-sun-300" />
            One account, every kind of night out
          </span>
          <h2 className="mt-6 text-balance font-display text-4xl font-extrabold leading-tight">
            The best seats in town are one sign-in away.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-300">
            From intimate theatre to stadium finals, Eventide keeps your plans, tickets and totals
            in one tidy place.
          </p>
          <ul className="mt-8 space-y-4">
            {highlights.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm text-slate-200">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-mint-400/20 text-mint-300">
                  <CheckIcon className="h-3.5 w-3.5" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-brand-200">
            <CalendarIcon className="h-5 w-5" />
          </span>
          <p className="text-xs leading-relaxed text-slate-300">
            <span className="font-semibold text-white">Instant confirmations.</span> Your booking
            and seats are reserved the moment you confirm.
          </p>
        </div>
      </aside>

      <main className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <Link
            to="/"
            className="mb-8 flex items-center justify-center gap-2.5 rounded-lg lg:hidden"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-coral-500 shadow-glow">
              <TicketIcon className="h-5 w-5 text-white" />
            </span>
            <span className="font-display text-xl font-bold text-ink-900">Eventide</span>
          </Link>

          <div className="mb-7">
            <p className="eyebrow">Welcome to Eventide</p>
            <h1 className="mt-2 text-3xl font-bold text-ink-900 sm:text-4xl">{title}</h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{subtitle}</p>
          </div>

          <div className="card p-6 sm:p-7">{children}</div>

          <div className="mt-6 text-center text-sm text-slate-600">{footer}</div>
        </div>
      </main>
    </div>
  );
}
