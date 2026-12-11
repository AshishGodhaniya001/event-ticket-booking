import { useState, type FormEvent } from 'react';
import { bookEvent } from '../api';
import { getErrorMessage } from '../lib/errors';
import { formatCurrency, formatDateTime } from '../lib/format';
import type { Booking, EventItem } from '../types';
import { Modal } from './ui/Modal';
import { Spinner } from './ui/Spinner';
import { useToast } from './ui/ToastProvider';
import { CalendarIcon, MapPinIcon, MinusIcon, PlusIcon, SeatIcon, TicketIcon } from './ui/icons';

interface BookingModalProps {
  event: EventItem;
  onClose: () => void;
  onBooked: (booking: Booking) => void;
}

export function BookingModal({ event, onClose, onBooked }: BookingModalProps) {
  const toast = useToast();
  const max = Math.max(1, event.seatsAvailable);
  const [value, setValue] = useState('1');
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const parsed = Number(value);
  const valid = Number.isInteger(parsed) && parsed >= 1 && parsed <= max;
  const total = valid ? parsed * event.ticketPrice : 0;

  const step = (delta: number) => {
    setTouched(true);
    const current = Number.isInteger(parsed) ? parsed : 1;
    setValue(String(Math.min(max, Math.max(1, current + delta))));
  };

  const handleSubmit = async (submitEvent: FormEvent<HTMLFormElement>) => {
    submitEvent.preventDefault();
    setTouched(true);
    if (!valid || submitting) return;

    setSubmitting(true);
    setServerError(null);
    try {
      const booking = await bookEvent(event.id, parsed);
      toast.success(
        'Booking confirmed',
        `${parsed} ticket${parsed === 1 ? '' : 's'} for ${event.name}.`,
      );
      onBooked(booking);
    } catch (error) {
      const message = getErrorMessage(error);
      setServerError(message);
      toast.error('Could not complete booking', message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open
      onClose={submitting ? () => undefined : onClose}
      title="Book your tickets"
      description={`Secure your spot at ${event.name}.`}
      size="md"
    >
      <form onSubmit={handleSubmit} noValidate>
        <div className="rounded-2xl bg-gradient-to-br from-ink-900 to-ink-800 p-4 text-white">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-300">
            {event.eventCode}
          </p>
          <h3 className="mt-1 text-lg font-bold">{event.name}</h3>
          <div className="mt-2 space-y-1.5 text-sm text-slate-300">
            <p className="flex items-center gap-2">
              <MapPinIcon className="h-4 w-4 text-brand-300" />
              {event.venue}
            </p>
            <p className="flex items-center gap-2">
              <CalendarIcon className="h-4 w-4 text-brand-300" />
              {formatDateTime(event.dateTime)}
            </p>
          </div>
        </div>

        <div className="mt-5">
          <label htmlFor="ticket-count" className="label">
            Number of tickets
          </label>
          <div className="flex items-stretch gap-2">
            <button
              type="button"
              onClick={() => step(-1)}
              disabled={valid && parsed <= 1}
              aria-label="Decrease ticket count"
              className="btn-secondary w-12 shrink-0 px-0"
            >
              <MinusIcon className="h-4 w-4" />
            </button>
            <input
              id="ticket-count"
              type="number"
              min={1}
              max={max}
              step={1}
              inputMode="numeric"
              value={value}
              onChange={(changeEvent) => {
                setValue(changeEvent.target.value);
                setTouched(true);
                setServerError(null);
              }}
              onBlur={() => setTouched(true)}
              aria-invalid={touched && !valid}
              aria-describedby="ticket-count-help"
              className="input no-spinner text-center text-lg font-bold"
            />
            <button
              type="button"
              onClick={() => step(1)}
              disabled={valid && parsed >= max}
              aria-label="Increase ticket count"
              className="btn-secondary w-12 shrink-0 px-0"
            >
              <PlusIcon className="h-4 w-4" />
            </button>
          </div>
          <div id="ticket-count-help" className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-xs text-slate-500">
              <SeatIcon className="h-3.5 w-3.5" />
              {event.seatsAvailable.toLocaleString()} seats available · max {max} per booking
            </p>
            <div className="flex gap-1.5">
              {[1, 2, 4]
                .filter((count) => count <= max)
                .map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setValue(String(count))}
                    className={`rounded-lg border px-2 py-1 text-xs font-semibold transition ${
                      parsed === count
                        ? 'border-brand-500 bg-brand-50 text-brand-700'
                        : 'border-slate-200 text-slate-500 hover:border-slate-300 hover:text-ink-800'
                    }`}
                  >
                    {count}
                  </button>
                ))}
            </div>
          </div>
          {touched && !valid ? (
            <p role="alert" className="field-error">
              <span aria-hidden="true">⚠</span>
              Choose a whole number between 1 and {max}.
            </p>
          ) : null}
        </div>

        <dl className="mt-5 space-y-2 rounded-2xl bg-slate-50 p-4 text-sm">
          <div className="flex items-center justify-between">
            <dt className="text-slate-600">
              {formatCurrency(event.ticketPrice)} × {valid ? parsed : 0} ticket
              {valid && parsed === 1 ? '' : 's'}
            </dt>
            <dd className="font-medium text-ink-900">{formatCurrency(total)}</dd>
          </div>
          <div className="flex items-center justify-between border-t border-slate-200 pt-2">
            <dt className="font-semibold text-ink-900">Total</dt>
            <dd className="text-xl font-bold text-brand-700">{formatCurrency(total)}</dd>
          </div>
        </dl>

        {serverError ? (
          <p role="alert" className="mt-4 rounded-xl bg-rose-50 px-3 py-2.5 text-sm font-medium text-rose-700">
            {serverError}
          </p>
        ) : null}

        <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" className="btn-secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </button>
          <button type="submit" className="btn-primary sm:min-w-44" disabled={!valid || submitting}>
            {submitting ? <Spinner className="h-4 w-4" /> : <TicketIcon className="h-4 w-4" />}
            {submitting ? 'Booking…' : `Confirm · ${formatCurrency(total)}`}
          </button>
        </div>
      </form>
    </Modal>
  );
}
