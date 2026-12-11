import { categoryMeta } from '../lib/categories';
import { isEventBookable, isEventStarted, isSoldOut } from '../lib/event';
import { formatCurrency, formatDateTime } from '../lib/format';
import type { EventItem } from '../types';
import { CategoryBadge } from './ui/Badges';
import { CalendarIcon, MapPinIcon, SeatIcon, TicketIcon } from './ui/icons';

interface EventCardProps {
  event: EventItem;
  now?: number;
  onBook: (event: EventItem) => void;
}

export function EventCard({ event, now = Date.now(), onBook }: EventCardProps) {
  const started = isEventStarted(event.dateTime, now);
  const soldOut = isSoldOut(event);
  const bookable = isEventBookable(event, now);
  const meta = categoryMeta[event.category];

  return (
    <article className="group card flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <div className={`relative h-36 overflow-hidden bg-gradient-to-br ${meta.gradient} p-4`}>
        <div
          aria-hidden="true"
          className="absolute -right-8 -top-10 h-32 w-32 rounded-full border-[18px] border-white/15"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-16 -left-6 h-32 w-32 rounded-full bg-white/10 blur-sm"
        />
        <div className="relative flex items-start justify-between gap-2">
          <span className="rounded-full border border-white/25 bg-white/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-white backdrop-blur">
            {event.eventCode}
          </span>
          {soldOut ? (
            <span className="rounded-full bg-ink-950/80 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
              Sold out
            </span>
          ) : started ? (
            <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-slate-700">
              Started
            </span>
          ) : null}
        </div>
        <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-2">
          <CategoryBadge
            category={event.category}
            className="!bg-white/95 !text-ink-800 !ring-white/60"
          />
          <span className="flex items-center gap-1.5 rounded-full bg-ink-950/30 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
            <CalendarIcon className="h-3.5 w-3.5" />
            {new Intl.DateTimeFormat('en-US', {
              month: 'short',
              day: 'numeric',
            }).format(new Date(event.dateTime))}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-bold leading-snug text-ink-900 transition group-hover:text-brand-700">
          {event.name}
        </h3>
        <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-slate-600">
          <MapPinIcon className="h-4 w-4 shrink-0 text-slate-400" />
          <span className="truncate">{event.venue}</span>
        </p>
        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-500">
          <CalendarIcon className="h-4 w-4 shrink-0 text-slate-400" />
          {formatDateTime(event.dateTime)}
        </p>

        <div className="mt-5 flex items-end justify-between gap-3 border-t border-slate-100 pt-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              per ticket
            </p>
            <p className="text-2xl font-bold tracking-tight text-ink-900">
              {formatCurrency(event.ticketPrice)}
            </p>
            <p
              className={`mt-1 flex items-center gap-1.5 text-xs font-semibold ${
                soldOut
                  ? 'text-rose-600'
                  : event.seatsAvailable <= 25
                    ? 'text-amber-600'
                    : 'text-emerald-600'
              }`}
            >
              <SeatIcon className="h-3.5 w-3.5" />
              {soldOut
                ? 'No seats left'
                : started
                  ? 'Booking closed'
                  : `${event.seatsAvailable.toLocaleString()} seats left`}
            </p>
          </div>
          <button
            type="button"
            className="btn-primary"
            onClick={() => onBook(event)}
            disabled={!bookable}
            aria-label={`Book tickets for ${event.name}`}
          >
            <TicketIcon className="h-4 w-4" />
            Book
          </button>
        </div>
      </div>
    </article>
  );
}
