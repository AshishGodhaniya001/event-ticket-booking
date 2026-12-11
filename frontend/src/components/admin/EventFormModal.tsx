import { useState, type FormEvent } from 'react';
import { createEvent, updateEvent } from '../../api';
import { CATEGORIES, categoryLabel } from '../../lib/categories';
import { getErrorMessage } from '../../lib/errors';
import { dateTimeInputToIso, formatDateTimeInput } from '../../lib/format';
import type { Category, EventInput, EventItem } from '../../types';
import { Modal } from '../ui/Modal';
import { Spinner } from '../ui/Spinner';
import { useToast } from '../ui/ToastProvider';

interface EventFormModalProps {
  event: EventItem | null;
  onClose: () => void;
  onSaved: () => void;
}

interface FormState {
  eventCode: string;
  name: string;
  venue: string;
  category: Category;
  dateTime: string;
  ticketPrice: string;
  seatsAvailable: string;
}

type FieldName = keyof FormState;

const initialForm = (event: EventItem | null): FormState =>
  event
    ? {
        eventCode: event.eventCode,
        name: event.name,
        venue: event.venue,
        category: event.category,
        dateTime: formatDateTimeInput(event.dateTime),
        ticketPrice: String(event.ticketPrice),
        seatsAvailable: String(event.seatsAvailable),
      }
    : {
        eventCode: '',
        name: '',
        venue: '',
        category: 'concert',
        dateTime: '',
        ticketPrice: '',
        seatsAvailable: '',
      };

const validate = (form: FormState): Partial<Record<FieldName, string>> => {
  const errors: Partial<Record<FieldName, string>> = {};
  if (!form.eventCode.trim()) errors.eventCode = 'Event code is required.';
  if (!form.name.trim()) errors.name = 'Event name is required.';
  if (!form.venue.trim()) errors.venue = 'Venue is required.';

  if (!form.dateTime) {
    errors.dateTime = 'Date and time are required.';
  } else if (Number.isNaN(Date.parse(form.dateTime))) {
    errors.dateTime = 'Enter a valid date and time.';
  }

  const price = Number(form.ticketPrice);
  if (form.ticketPrice === '' || !Number.isFinite(price) || price < 0) {
    errors.ticketPrice = 'Price must be zero or more.';
  }

  const seats = Number(form.seatsAvailable);
  if (!Number.isInteger(seats) || seats < 0) {
    errors.seatsAvailable = 'Seats must be a whole number of zero or more.';
  }

  return errors;
};

export function EventFormModal({ event, onClose, onSaved }: EventFormModalProps) {
  const toast = useToast();
  const [form, setForm] = useState<FormState>(() => initialForm(event));
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const update = (key: FieldName, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    setServerError(null);
  };

  const handleSubmit = async (submitEvent: FormEvent<HTMLFormElement>) => {
    submitEvent.preventDefault();
    const validation = validate(form);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    const payload: EventInput = {
      eventCode: form.eventCode.trim(),
      name: form.name.trim(),
      venue: form.venue.trim(),
      category: form.category,
      dateTime: dateTimeInputToIso(form.dateTime),
      ticketPrice: Number(form.ticketPrice),
      seatsAvailable: Number(form.seatsAvailable),
    };

    setSubmitting(true);
    setServerError(null);
    try {
      if (event) {
        await updateEvent(event.id, payload);
        toast.success('Event updated', `${payload.name} has been saved.`);
      } else {
        await createEvent(payload);
        toast.success('Event created', `${payload.name} is now on sale.`);
      }
      onSaved();
    } catch (caught) {
      const message = getErrorMessage(caught);
      setServerError(message);
      toast.error('Could not save event', message);
    } finally {
      setSubmitting(false);
    }
  };

  const fieldError = (key: FieldName) =>
    errors[key] ? (
      <p role="alert" className="field-error">
        <span aria-hidden="true">⚠</span>
        {errors[key]}
      </p>
    ) : null;

  return (
    <Modal
      open
      onClose={submitting ? () => undefined : onClose}
      title={event ? 'Edit event' : 'Create a new event'}
      description={
        event
          ? 'Update the details below. Changes are visible to attendees immediately.'
          : 'Fill in the details to put a new event on sale.'
      }
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {serverError ? (
          <p
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm font-medium text-rose-700"
          >
            {serverError}
          </p>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="event-code" className="label">
              Event code
            </label>
            <input
              id="event-code"
              className="input uppercase"
              placeholder="LIVE-001"
              value={form.eventCode}
              onChange={(changeEvent) => update('eventCode', changeEvent.target.value)}
              aria-invalid={Boolean(errors.eventCode)}
            />
            {fieldError('eventCode')}
          </div>

          <div>
            <label htmlFor="event-name" className="label">
              Event name
            </label>
            <input
              id="event-name"
              className="input"
              placeholder="City Lights Live"
              value={form.name}
              onChange={(changeEvent) => update('name', changeEvent.target.value)}
              aria-invalid={Boolean(errors.name)}
            />
            {fieldError('name')}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="event-venue" className="label">
              Venue
            </label>
            <input
              id="event-venue"
              className="input"
              placeholder="Riverside Arena"
              value={form.venue}
              onChange={(changeEvent) => update('venue', changeEvent.target.value)}
              aria-invalid={Boolean(errors.venue)}
            />
            {fieldError('venue')}
          </div>

          <div>
            <label htmlFor="event-category" className="label">
              Category
            </label>
            <select
              id="event-category"
              className="input"
              value={form.category}
              onChange={(changeEvent) => update('category', changeEvent.target.value as Category)}
            >
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {categoryLabel(category)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="event-date-time" className="label">
            Date and time
          </label>
          <input
            id="event-date-time"
            type="datetime-local"
            className="input"
            value={form.dateTime}
            onChange={(changeEvent) => update('dateTime', changeEvent.target.value)}
            aria-invalid={Boolean(errors.dateTime)}
          />
          {fieldError('dateTime')}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="event-price" className="label">
              Ticket price ($)
            </label>
            <input
              id="event-price"
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              className="input"
              placeholder="45"
              value={form.ticketPrice}
              onChange={(changeEvent) => update('ticketPrice', changeEvent.target.value)}
              aria-invalid={Boolean(errors.ticketPrice)}
            />
            {fieldError('ticketPrice')}
          </div>

          <div>
            <label htmlFor="event-seats" className="label">
              Seats available
            </label>
            <input
              id="event-seats"
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              className="input"
              placeholder="500"
              value={form.seatsAvailable}
              onChange={(changeEvent) => update('seatsAvailable', changeEvent.target.value)}
              aria-invalid={Boolean(errors.seatsAvailable)}
            />
            {fieldError('seatsAvailable')}
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          <button type="button" className="btn-secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </button>
          <button type="submit" className="btn-primary sm:min-w-40" disabled={submitting}>
            {submitting ? <Spinner className="h-4 w-4" /> : null}
            {submitting ? 'Saving…' : event ? 'Save changes' : 'Create event'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
