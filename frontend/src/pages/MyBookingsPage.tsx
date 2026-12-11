import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { cancelBooking, listMyBookings } from '../api';
import { ApiError } from '../api/client';
import { BookingCard } from '../components/BookingCard';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadingBlock } from '../components/ui/Spinner';
import { useToast } from '../components/ui/ToastProvider';
import {
  ArrowRightIcon,
  CalendarIcon,
  CreditCardIcon,
  InboxIcon,
  TicketIcon,
} from '../components/ui/icons';
import { getErrorMessage } from '../lib/errors';
import { formatCurrency } from '../lib/format';
import type { Booking } from '../types';

export function MyBookingsPage() {
  const toast = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingCancel, setPendingCancel] = useState<Booking | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setBookings(await listMyBookings());
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 401) return;
      setError(getErrorMessage(caught));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleConfirmCancel = async () => {
    if (!pendingCancel || cancelling) return;
    setCancelling(true);
    try {
      const updated = await cancelBooking(pendingCancel.id);
      setBookings((current) =>
        current.map((booking) => (booking.id === updated.id ? updated : booking)),
      );
      toast.success(
        'Booking cancelled',
        `Your ${pendingCancel.tickets} ticket${pendingCancel.tickets === 1 ? '' : 's'} were released.`,
      );
      setPendingCancel(null);
    } catch (caught) {
      toast.error('Could not cancel booking', getErrorMessage(caught));
    } finally {
      setCancelling(false);
    }
  };

  const confirmed = bookings.filter((booking) => booking.status === 'confirmed');
  const tickets = confirmed.reduce((total, booking) => total + booking.tickets, 0);
  const spend = confirmed.reduce((total, booking) => total + booking.totalPrice, 0);

  return (
    <div className="shell space-y-7 sm:space-y-9">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Your plans</p>
          <h1 className="mt-1 text-3xl font-bold text-ink-900 sm:text-4xl">My bookings</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
            Everything you have reserved, in one place. Cancel any confirmed booking before its
            event starts and the seats go straight back on sale.
          </p>
        </div>
        <Link to="/" className="btn-secondary self-start sm:self-auto">
          <CalendarIcon className="h-4 w-4" />
          Browse events
        </Link>
      </div>

      <dl className="grid gap-4 sm:grid-cols-3">
        <div className="card flex items-center gap-4 p-5">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
            <TicketIcon className="h-5 w-5" />
          </span>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Confirmed bookings
            </dt>
            <dd className="mt-0.5 text-2xl font-bold text-ink-900">{confirmed.length}</dd>
          </div>
        </div>
        <div className="card flex items-center gap-4 p-5">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <InboxIcon className="h-5 w-5" />
          </span>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Tickets reserved
            </dt>
            <dd className="mt-0.5 text-2xl font-bold text-ink-900">{tickets}</dd>
          </div>
        </div>
        <div className="card flex items-center gap-4 p-5">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <CreditCardIcon className="h-5 w-5" />
          </span>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Active spend
            </dt>
            <dd className="mt-0.5 text-2xl font-bold text-ink-900">{formatCurrency(spend)}</dd>
          </div>
        </div>
      </dl>

      {loading ? (
        <LoadingBlock label="Loading your bookings" rows={3} />
      ) : error ? (
        <EmptyState
          title="We could not load your bookings"
          description={error}
          action={
            <button type="button" className="btn-primary" onClick={() => void load()}>
              Try again
            </button>
          }
        />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={<TicketIcon className="h-8 w-8" />}
          title="No bookings yet"
          description="When you book an event, it will show up here with your tickets, total and status."
          action={
            <Link to="/" className="btn-primary">
              Find an event
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              cancelling={cancelling && pendingCancel?.id === booking.id}
              onCancel={setPendingCancel}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingCancel)}
        title="Cancel this booking?"
        message={
          pendingCancel
            ? `${pendingCancel.tickets} ticket${
                pendingCancel.tickets === 1 ? '' : 's'
              } for ${pendingCancel.eventName} will be released and ${formatCurrency(
                pendingCancel.totalPrice,
              )} will be removed from your active bookings. This cannot be undone.`
            : ''
        }
        confirmLabel="Yes, cancel booking"
        cancelLabel="Keep booking"
        busy={cancelling}
        onConfirm={() => void handleConfirmCancel()}
        onClose={() => {
          if (!cancelling) setPendingCancel(null);
        }}
      />
    </div>
  );
}
