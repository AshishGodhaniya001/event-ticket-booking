import { useCallback, useEffect, useState } from 'react';
import { deleteEvent, listEvents } from '../api';
import { ApiError } from '../api/client';
import { AddSeatsModal } from '../components/admin/AddSeatsModal';
import { EventFormModal } from '../components/admin/EventFormModal';
import { CategoryBadge } from '../components/ui/Badges';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadingBlock } from '../components/ui/Spinner';
import { useToast } from '../components/ui/ToastProvider';
import {
  CalendarIcon,
  ChartIcon,
  EditIcon,
  PlusIcon,
  SeatIcon,
  ShieldIcon,
  TrashIcon,
} from '../components/ui/icons';
import { getErrorMessage } from '../lib/errors';
import { formatCurrency, formatDateTime } from '../lib/format';
import type { EventItem } from '../types';

type FormState = { mode: 'create' } | { mode: 'edit'; event: EventItem } | null;

export function AdminPage() {
  const toast = useToast();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formState, setFormState] = useState<FormState>(null);
  const [seatsEvent, setSeatsEvent] = useState<EventItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EventItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setEvents(await listEvents());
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

  const handleDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await deleteEvent(deleteTarget.id);
      toast.success('Event deleted', `${deleteTarget.name} was removed.`);
      setDeleteTarget(null);
      void load();
    } catch (caught) {
      toast.error('Could not delete event', getErrorMessage(caught));
    } finally {
      setDeleting(false);
    }
  };

  const seatsOnSale = events.reduce((total, event) => total + event.seatsAvailable, 0);
  const averagePrice =
    events.length > 0
      ? events.reduce((total, event) => total + event.ticketPrice, 0) / events.length
      : 0;
  const categories = new Set(events.map((event) => event.category)).size;

  return (
    <div className="shell space-y-7 sm:space-y-9">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow flex items-center gap-1.5">
            <ShieldIcon className="h-3.5 w-3.5" />
            Admin console
          </p>
          <h1 className="mt-1 text-3xl font-bold text-ink-900 sm:text-4xl">Manage events</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
            Create and edit events, release extra seats, or remove an event from the line-up.
            Attendees see changes immediately.
          </p>
        </div>
        <button
          type="button"
          className="btn-primary self-start sm:self-auto"
          onClick={() => setFormState({ mode: 'create' })}
        >
          <PlusIcon className="h-4 w-4" />
          New event
        </button>
      </div>

      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="card p-5">
          <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <CalendarIcon className="h-3.5 w-3.5" />
            Upcoming
          </dt>
          <dd className="mt-1.5 text-2xl font-bold text-ink-900">{events.length}</dd>
        </div>
        <div className="card p-5">
          <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <SeatIcon className="h-3.5 w-3.5" />
            Seats on sale
          </dt>
          <dd className="mt-1.5 text-2xl font-bold text-ink-900">
            {seatsOnSale.toLocaleString()}
          </dd>
        </div>
        <div className="card p-5">
          <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <ChartIcon className="h-3.5 w-3.5" />
            Average price
          </dt>
          <dd className="mt-1.5 text-2xl font-bold text-ink-900">{formatCurrency(averagePrice)}</dd>
        </div>
        <div className="card p-5">
          <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <ShieldIcon className="h-3.5 w-3.5" />
            Categories
          </dt>
          <dd className="mt-1.5 text-2xl font-bold text-ink-900">{categories}</dd>
        </div>
      </dl>

      {loading ? (
        <LoadingBlock label="Loading events for admin" rows={4} />
      ) : error ? (
        <EmptyState
          title="We could not load the events"
          description={error}
          action={
            <button type="button" className="btn-primary" onClick={() => void load()}>
              Try again
            </button>
          }
        />
      ) : events.length === 0 ? (
        <EmptyState
          icon={<CalendarIcon className="h-8 w-8" />}
          title="No upcoming events"
          description="Create your first event and it will appear on the attendee dashboard right away."
          action={
            <button
              type="button"
              className="btn-primary"
              onClick={() => setFormState({ mode: 'create' })}
            >
              <PlusIcon className="h-4 w-4" />
              Create an event
            </button>
          }
        />
      ) : (
        <>
          <div className="card hidden overflow-hidden lg:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">Upcoming events available for administration</caption>
                <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                  <tr>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Event
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Date &amp; time
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Price
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Seats
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {events.map((event) => (
                    <tr key={event.id} className="transition hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <div className="flex items-start gap-3">
                          <span
                            aria-hidden="true"
                            className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600"
                          >
                            <CalendarIcon className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="font-semibold text-ink-900">{event.name}</p>
                            <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                              <span className="font-mono uppercase">{event.eventCode}</span>
                              <CategoryBadge category={event.category} />
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {formatDateTime(event.dateTime)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 font-semibold text-ink-900">
                        {formatCurrency(event.ticketPrice)}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`font-semibold ${
                            event.seatsAvailable <= 0
                              ? 'text-rose-600'
                              : event.seatsAvailable <= 25
                                ? 'text-amber-600'
                                : 'text-emerald-600'
                          }`}
                        >
                          {event.seatsAvailable.toLocaleString()}
                        </span>
                        <span className="ml-1 text-xs text-slate-400">left</span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setSeatsEvent(event)}
                            className="btn-ghost p-2"
                            aria-label={`Add seats to ${event.name}`}
                            title="Add seats"
                          >
                            <PlusIcon className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setFormState({ mode: 'edit', event })}
                            className="btn-ghost p-2"
                            aria-label={`Edit ${event.name}`}
                            title="Edit event"
                          >
                            <EditIcon className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(event)}
                            className="btn-ghost p-2 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                            aria-label={`Delete ${event.name}`}
                            title="Delete event"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-4 lg:hidden">
            {events.map((event) => (
              <article key={event.id} className="card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                      {event.eventCode}
                    </p>
                    <h2 className="mt-1 text-base font-bold text-ink-900">{event.name}</h2>
                  </div>
                  <CategoryBadge category={event.category} />
                </div>
                <p className="mt-2 text-sm text-slate-600">{formatDateTime(event.dateTime)}</p>
                <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-sm">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Price
                    </p>
                    <p className="font-semibold text-ink-900">{formatCurrency(event.ticketPrice)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Seats left
                    </p>
                    <p className="font-semibold text-ink-900">
                      {event.seatsAvailable.toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    className="btn-secondary btn-sm justify-center"
                    onClick={() => setSeatsEvent(event)}
                  >
                    <PlusIcon className="h-3.5 w-3.5" />
                    Seats
                  </button>
                  <button
                    type="button"
                    className="btn-secondary btn-sm justify-center"
                    onClick={() => setFormState({ mode: 'edit', event })}
                  >
                    <EditIcon className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn-secondary btn-sm justify-center border-rose-200 text-rose-700 hover:bg-rose-50"
                    onClick={() => setDeleteTarget(event)}
                  >
                    <TrashIcon className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {formState ? (
        <EventFormModal
          key={formState.mode === 'edit' ? formState.event.id : 'new'}
          event={formState.mode === 'edit' ? formState.event : null}
          onClose={() => setFormState(null)}
          onSaved={() => {
            setFormState(null);
            void load();
          }}
        />
      ) : null}

      {seatsEvent ? (
        <AddSeatsModal
          event={seatsEvent}
          onClose={() => setSeatsEvent(null)}
          onSaved={() => {
            setSeatsEvent(null);
            void load();
          }}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this event?"
        message={
          deleteTarget
            ? `${deleteTarget.name} will be removed from the line-up. This cannot be undone.`
            : ''
        }
        confirmLabel="Yes, delete event"
        cancelLabel="Keep event"
        busy={deleting}
        onConfirm={() => void handleDelete()}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
      />
    </div>
  );
}
