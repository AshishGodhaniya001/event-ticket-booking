import { Link } from 'react-router-dom';
import { ArrowRightIcon, TicketIcon } from '../components/ui/icons';

export function NotFoundPage() {
  return (
    <div className="shell">
      <div className="card mx-auto max-w-xl px-6 py-16 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
          <TicketIcon className="h-8 w-8" />
        </div>
        <p className="mt-6 text-sm font-bold uppercase tracking-[0.2em] text-brand-600">404</p>
        <h1 className="mt-2 text-3xl font-bold text-ink-900">This page has left the venue</h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          The link you followed does not exist. Head back to the events list to find your next
          night out.
        </p>
        <Link to="/" className="btn-primary mt-7">
          Back to events
          <ArrowRightIcon className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
