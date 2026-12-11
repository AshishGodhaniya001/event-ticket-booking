import { useState, type FormEvent } from 'react';
import type { EventSearchParams } from '../api';
import { CATEGORIES, categoryLabel } from '../lib/categories';
import { FilterIcon, SearchIcon } from './ui/icons';
import { Spinner } from './ui/Spinner';

interface SearchFiltersProps {
  onSearch: (params: EventSearchParams) => void;
  onReset: () => void;
  loading?: boolean;
}

interface FormState {
  name: string;
  venue: string;
  category: string;
  from: string;
  to: string;
  minPrice: string;
  maxPrice: string;
}

const emptyForm: FormState = {
  name: '',
  venue: '',
  category: '',
  from: '',
  to: '',
  minPrice: '',
  maxPrice: '',
};

export function countActiveFilters<T extends object>(params: T): number {
  return Object.values(params).filter((value) => value !== undefined && value !== '').length;
}

export function SearchFilters({ onSearch, onReset, loading = false }: SearchFiltersProps) {
  const [form, setForm] = useState<FormState>(emptyForm);
  const [error, setError] = useState<string | null>(null);

  const update = (key: keyof FormState, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
    setError(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = form.name.trim();
    const trimmedVenue = form.venue.trim();
    const min = form.minPrice === '' ? undefined : Number(form.minPrice);
    const max = form.maxPrice === '' ? undefined : Number(form.maxPrice);

    if (min !== undefined && (!Number.isFinite(min) || min < 0)) {
      setError('Minimum price must be zero or more.');
      return;
    }
    if (max !== undefined && (!Number.isFinite(max) || max < 0)) {
      setError('Maximum price must be zero or more.');
      return;
    }
    if (min !== undefined && max !== undefined && min > max) {
      setError('Minimum price cannot be higher than maximum price.');
      return;
    }
    if (form.from && form.to && form.from > form.to) {
      setError('The start date must be before the end date.');
      return;
    }

    onSearch({
      name: trimmedName || undefined,
      venue: trimmedVenue || undefined,
      category: form.category || undefined,
      from: form.from || undefined,
      to: form.to || undefined,
      minPrice: min,
      maxPrice: max,
    });
  };

  const handleClear = () => {
    setForm(emptyForm);
    setError(null);
    onReset();
  };

  const activeCount = countActiveFilters({
    name: form.name.trim() || undefined,
    venue: form.venue.trim() || undefined,
    category: form.category || undefined,
    from: form.from || undefined,
    to: form.to || undefined,
    minPrice: form.minPrice || undefined,
    maxPrice: form.maxPrice || undefined,
  });

  return (
    <form
      onSubmit={handleSubmit}
      className="card relative overflow-hidden p-5 sm:p-6"
      aria-labelledby="filters-heading"
      noValidate
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 id="filters-heading" className="flex items-center gap-2 text-base font-bold text-ink-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
            <FilterIcon className="h-4 w-4" />
          </span>
          Search &amp; filters
          {activeCount > 0 ? (
            <span className="rounded-full bg-brand-100 px-2 py-0.5 text-xs font-bold text-brand-700">
              {activeCount} active
            </span>
          ) : null}
        </h2>
        <button
          type="button"
          onClick={handleClear}
          className="text-sm font-semibold text-slate-500 underline-offset-4 transition hover:text-brand-700 hover:underline"
        >
          Reset filters
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <label htmlFor="filter-name" className="label">
            Event name
          </label>
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="filter-name"
              type="search"
              className="input pl-9"
              placeholder="e.g. City Lights"
              value={form.name}
              onChange={(event) => update('name', event.target.value)}
            />
          </div>
        </div>

        <div>
          <label htmlFor="filter-venue" className="label">
            Venue
          </label>
          <input
            id="filter-venue"
            type="search"
            className="input"
            placeholder="e.g. Riverside Arena"
            value={form.venue}
            onChange={(event) => update('venue', event.target.value)}
          />
        </div>

        <div>
          <label htmlFor="filter-category" className="label">
            Category
          </label>
          <select
            id="filter-category"
            className="input"
            value={form.category}
            onChange={(event) => update('category', event.target.value)}
          >
            <option value="">All categories</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {categoryLabel(category)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-from" className="label">
            From date
          </label>
          <input
            id="filter-from"
            type="date"
            className="input"
            value={form.from}
            onChange={(event) => update('from', event.target.value)}
          />
        </div>

        <div>
          <label htmlFor="filter-to" className="label">
            To date
          </label>
          <input
            id="filter-to"
            type="date"
            className="input"
            value={form.to}
            onChange={(event) => update('to', event.target.value)}
          />
        </div>

        <div>
          <label htmlFor="filter-min-price" className="label">
            Min price ($)
          </label>
          <input
            id="filter-min-price"
            type="number"
            min="0"
            step="1"
            inputMode="numeric"
            className="input"
            placeholder="0"
            value={form.minPrice}
            onChange={(event) => update('minPrice', event.target.value)}
          />
        </div>

        <div>
          <label htmlFor="filter-max-price" className="label">
            Max price ($)
          </label>
          <input
            id="filter-max-price"
            type="number"
            min="0"
            step="1"
            inputMode="numeric"
            className="input"
            placeholder="500"
            value={form.maxPrice}
            onChange={(event) => update('maxPrice', event.target.value)}
          />
        </div>
      </div>

      {error ? (
        <p role="alert" className="field-error mt-4 text-sm">
          <span aria-hidden="true">⚠</span>
          {error}
        </p>
      ) : null}

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
        <button type="submit" className="btn-primary sm:min-w-36" disabled={loading}>
          {loading ? <Spinner className="h-4 w-4" /> : <SearchIcon className="h-4 w-4" />}
          {loading ? 'Searching…' : 'Search events'}
        </button>
      </div>
    </form>
  );
}
