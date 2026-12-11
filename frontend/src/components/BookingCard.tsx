import { canCancelBooking } from '../lib/event';
import { formatBookedDate, formatCurrency, formatDateTime } from '../lib/format';
import type { Booking } from '../types';
import { StatusBadge } from './ui/Badges';
import { CalendarIcon, MapPinIcon, SeatIcon, TicketIcon } from './ui/icons';

interface BookingCardProps {
  booking: Booking;
  now?: number;
  cancelling?: boolean;
  onCancel: (booking: Booking) => void;
}

export function BookingCard({
  booking,
  now = Date.now(),
  cancelling = false,
  onCancel,
}: BookingCardProps) {
  const cancellable = canCancelBooking(booking, now);

  return (
    <article className="card p-5 transition hover:shadow-lift sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={booking.status} />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Booking #{booking.id}
            </span>
          </div>
          <h3 className="mt-2 text-lg font-bold text-ink-900">{booking.eventName}</h3>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
            <span className="flex items-center gap-1.5">
              <MapPinIcon className="h-4 w-4 text-slate-400" />
              {booking.venue}
            </span>
            <span className="flex items-center gap-1.5">
              <CalendarIcon className="h-4 w-4 text-slate-400" />
              {formatDateTime(booking.dateTime)}
            </span>
          </p>
        </div>
        <div className="shrink-0 sm:text-right">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Total paid
          </p>
          <p className="text-2xl font-bold tracking-tight text-ink-900">
            {formatCurrency(booking.totalPrice)}
          </p>
        </div>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-3 rounded-2xl bg-slate-50 p-4 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Tickets
          </dt>
          <dd className="mt-0.5 flex items-center gap-1.5 font-semibold text-ink-900">
            <TicketIcon className="h-4 w-4 text-brand-500" />
            {booking.tickets}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Booked on
          </dt>
          <dd className="mt-0.5 font-medium text-ink-900">{formatBookedDate(booking.bookedAt)}</dd>
        </div>
        <div className="col-span-2 sm:col-span-1">
          <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Seats
          </dt>
          <dd className="mt-0.5 flex items-center gap-1.5 font-medium text-ink-900">
            <SeatIcon className="h-4 w-4 text-slate-400" />
            {booking.tickets} reserved
          </dd>
        </div>
      </dl>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-500">
          {booking.status === 'cancelled'
            ? 'This booking was cancelled and the seats were returned.'
            : cancellable
              ? 'Changed your mind? You can cancel before the event starts.'
              : 'This event has started, so this booking can no longer be cancelled.'}
        </p>
        {cancellable ? (
          <button
            type="button"
            className="btn-secondary btn-sm self-start border-rose-200 text-rose-700 hover:border-rose-300 hover:bg-rose-50 sm:self-auto"
            onClick={() => onCancel(booking)}
            disabled={cancelling}
          >
            {cancelling ? 'Cancelling…' : 'Cancel booking'}
          </button>
        ) : null}
      </div>
    </article>
  );
}
