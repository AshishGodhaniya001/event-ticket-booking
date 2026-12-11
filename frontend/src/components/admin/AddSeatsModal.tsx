import { useState, type FormEvent } from 'react';
import { addSeats } from '../../api';
import { getErrorMessage } from '../../lib/errors';
import type { EventItem } from '../../types';
import { Modal } from '../ui/Modal';
import { Spinner } from '../ui/Spinner';
import { useToast } from '../ui/ToastProvider';
import { SeatIcon } from '../ui/icons';

interface AddSeatsModalProps {
  event: EventItem;
  onClose: () => void;
  onSaved: () => void;
}

export function AddSeatsModal({ event, onClose, onSaved }: AddSeatsModalProps) {
  const toast = useToast();
  const [value, setValue] = useState('50');
  const [error, setError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const parsed = Number(value);
  const valid = Number.isInteger(parsed) && parsed >= 1;
  const newTotal = valid ? event.seatsAvailable + parsed : event.seatsAvailable;

  const handleSubmit = async (submitEvent: FormEvent<HTMLFormElement>) => {
    submitEvent.preventDefault();
    if (!valid) {
      setError('Enter a whole number of at least 1.');
      return;
    }
    setError(null);
    setServerError(null);
    setSubmitting(true);
    try {
      await addSeats(event.id, parsed);
      toast.success('Seats added', `${parsed} seats were added to ${event.name}.`);
      onSaved();
    } catch (caught) {
      const message = getErrorMessage(caught);
      setServerError(message);
      toast.error('Could not add seats', message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open
      onClose={submitting ? () => undefined : onClose}
      title="Add seats"
      description={`Release more tickets for ${event.name}.`}
      size="sm"
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
            <SeatIcon className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Currently available
            </p>
            <p className="text-lg font-bold text-ink-900">
              {event.seatsAvailable.toLocaleString()} seats
            </p>
          </div>
        </div>

        <div>
          <label htmlFor="add-seats-count" className="label">
            Seats to add
          </label>
          <input
            id="add-seats-count"
            type="number"
            min={1}
            step={1}
            inputMode="numeric"
            className="input"
            value={value}
            onChange={(changeEvent) => {
              setValue(changeEvent.target.value);
              setError(null);
              setServerError(null);
            }}
            aria-invalid={Boolean(error)}
          />
          {error ? (
            <p role="alert" className="field-error">
              <span aria-hidden="true">⚠</span>
              {error}
            </p>
          ) : (
            <p className="mt-1.5 text-xs text-slate-500">
              New total: <span className="font-semibold text-ink-800">{newTotal}</span> seats
            </p>
          )}
        </div>

        {serverError ? (
          <p
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm font-medium text-rose-700"
          >
            {serverError}
          </p>
        ) : null}

        <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
          <button type="button" className="btn-secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? <Spinner className="h-4 w-4" /> : null}
            {submitting ? 'Adding…' : 'Add seats'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
