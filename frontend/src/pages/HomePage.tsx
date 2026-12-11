import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { listEvents, searchEvents, type EventSearchParams } from '../api';
import { BookingModal } from '../components/BookingModal';
import { EventCard } from '../components/EventCard';
import { SearchFilters, countActiveFilters } from '../components/SearchFilters';
import { EmptyState } from '../components/ui/EmptyState';
import { useToast } from '../components/ui/ToastProvider';
import {
  ArrowRightIcon,
  CalendarIcon,
  CheckIcon,
  SparklesIcon,
  TicketIcon,
} from '../components/ui/icons';
import { useAuth } from '../auth/AuthContext';
import { ApiError } from '../api/client';
import type { EventItem } from '../types';

const hasFilters = (params: EventSearchParams): boolean => countActiveFilters(params) > 0;

export function HomePage() {
  const { user } = useAuth();
  const toast = useToast();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filtered, setFiltered] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const lastParams = useRef<EventSearchParams>({});
  const requestId = useRef(0);

  const load = useCallback(async (params: EventSearchParams, isFiltered: boolean) => {
    const id = ++requestId.current;
    setLoading(true);
    setError(null);
    try {
      const data = isFiltered ? await searchEvents(params) : await listEvents();
      if (id !== requestId.current) return;
      setEvents(data);
    } catch (caught) {
      if (id !== requestId.current) return;
      if (caught instanceof ApiError && caught.status === 401) return;
      setError(
        caught instanceof ApiError
          ? caught.message
          : 'We could not load events right now. Please try again.',
      );
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load({}, false);
  }, [load]);

  const handleSearch = (params: EventSearchParams) => {
    lastParams.current = params;
    setFiltered(true);
    void load(params, true);
  };

  const handleReset = () => {
    lastParams.current = {};
    setFiltered(false);
    void load({}, false);
  };

  const refresh = () => {
    void load(lastParams.current, filtered);
  };

  const handleBooked = () => {
    setSelectedEvent(null);
    refresh();
  };

  const firstName = user?.email.split('@')[0] ?? 'there';
  const activeFilters = countActiveFilters(lastParams.current);

  return (
    <div className="shell space-y-10 sm:space-y-14">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-ink-950 via-ink-900 to-brand-900 px-6 py-12 text-white shadow-lift sm:px-10 sm:py-16">
        <div
          aria-hidden="true"
          className="absolute -right-20 -top-24 h-80 w-80 rounded-full bg-brand-500/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-coral-500/20 blur-3xl"
        />

        <div className="relative grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-brand-100 backdrop-blur">
              <SparklesIcon className="h-3.5 w-3.5 text-sun-300" />
              Welcome back, {firstName} — the good seats are waiting
            </span>
            <h1 className="mt-5 max-w-xl text-balance text-4xl font-extrabold leading-[1.05] sm:text-5xl lg:text-6xl">
              Find your next{' '}
              <span className="bg-gradient-to-r from-brand-300 via-coral-300 to-sun-300 bg-clip-text text-transparent">
                great night out.
              </span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-300 sm:text-lg">
              Concerts, conferences, sports and theatre — browse what&apos;s coming up, compare
              seats and lock in your tickets in seconds.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#events"
                className="btn-primary btn-lg bg-white text-ink-900 shadow-none hover:bg-brand-50 hover:text-brand-800"
              >
                <TicketIcon className="h-5 w-5" />
                Browse events
              </a>
              <Link
                to="/bookings"
                className="btn-secondary btn-lg border-white/20 bg-transparent text-white hover:border-white/40 hover:bg-white/10"
              >
                My bookings
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>
            <dl className="mt-9 grid max-w-lg grid-cols-3 gap-4 border-t border-white/10 pt-6">
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                  Upcoming
                </dt>
                <dd className="mt-1 text-2xl font-bold">
                  {loading ? '—' : events.length}
                  <span className="ml-1 text-xs font-medium text-slate-400">events</span>
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                  Categories
                </dt>
                <dd className="mt-1 text-2xl font-bold">
                  4<span className="ml-1 text-xs font-medium text-slate-400">to explore</span>
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                  Checkout
                </dt>
                <dd className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-mint-300">
                  <CheckIcon className="h-4 w-4" />
                  Instant
                </dd>
              </div>
            </dl>
          </div>

          <div aria-hidden="true" className="relative hidden justify-self-end lg:block">
            <div className="w-72 rotate-3 rounded-3xl border border-white/20 bg-white/10 p-6 shadow-lift backdrop-blur-md transition duration-500 hover:rotate-0">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-brand-200">
                  Eventide
                </span>
                <TicketIcon className="h-5 w-5 text-white/80" />
              </div>
              <p className="mt-8 font-display text-2xl font-bold leading-tight">
                City Lights
                <br />
                Live
              </p>
              <p className="mt-1 text-xs text-slate-300">Riverside Arena · 7:30 PM</p>
              <div className="my-5 border-t border-dashed border-white/25" />
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-slate-400">Admit</p>
                  <p className="font-display text-xl font-bold">02</p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15">
                  <CalendarIcon className="h-5 w-5" />
                </div>
              </div>
            </div>
            <div className="absolute -bottom-5 -left-6 w-40 -rotate-6 rounded-2xl border border-white/15 bg-ink-800/90 p-4 shadow-lift backdrop-blur">
              <p className="text-[10px] font-bold uppercase tracking-widest text-mint-300">
                Booking confirmed
              </p>
              <p className="mt-1 text-xs text-slate-300">Your seats are locked in.</p>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="filters-heading">
        <SearchFilters onSearch={handleSearch} onReset={handleReset} loading={loading} />
      </section>

      <section id="events" aria-labelledby="events-heading" className="scroll-mt-24">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">{filtered ? 'Filtered results' : 'Coming up'}</p>
            <h2 id="events-heading" className="section-title mt-1">
              {filtered ? 'Matching events' : 'Upcoming events'}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              {loading
                ? 'Loading the latest line-up…'
                : `${events.length} event${events.length === 1 ? '' : 's'}${
                    filtered && activeFilters > 0 ? ` matching ${activeFilters} filter${activeFilters === 1 ? '' : 's'}` : ''
                  }`}
            </p>
          </div>
          {filtered ? (
            <button type="button" className="btn-secondary btn-sm" onClick={handleReset}>
              Clear filters
            </button>
          ) : null}
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="card overflow-hidden">
                <div className="skeleton h-36 w-full rounded-none" />
                <div className="space-y-3 p-5">
                  <div className="skeleton h-5 w-3/4" />
                  <div className="skeleton h-3.5 w-1/2" />
                  <div className="skeleton h-3.5 w-2/3" />
                  <div className="flex items-center justify-between pt-4">
                    <div className="skeleton h-10 w-24" />
                    <div className="skeleton h-10 w-24" />
                  </div>
                </div>
              </div>
            ))}
            <span className="sr-only">Loading events</span>
          </div>
        ) : error ? (
          <EmptyState
            title="Events are out of reach"
            description={error}
            action={
              <button type="button" className="btn-primary" onClick={refresh}>
                Try again
              </button>
            }
          />
        ) : events.length === 0 ? (
          <EmptyState
            icon={<CalendarIcon className="h-8 w-8" />}
            title={filtered ? 'No events match those filters' : 'No upcoming events yet'}
            description={
              filtered
                ? 'Try widening the date or price range, or clear a filter or two.'
                : 'New events are added regularly. Check back soon for the next line-up.'
            }
            action={
              filtered ? (
                <button type="button" className="btn-primary" onClick={handleReset}>
                  Clear filters
                </button>
              ) : undefined
            }
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {events.map((event) => (
              <EventCard key={event.id} event={event} onBook={setSelectedEvent} />
            ))}
          </div>
        )}
      </section>

      {selectedEvent ? (
        <BookingModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onBooked={handleBooked}
        />
      ) : null}
    </div>
  );
}
