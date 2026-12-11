import type { BookingStatus, Category } from '../../types';
import { categoryMeta } from '../../lib/categories';

export function CategoryBadge({
  category,
  className = '',
}: {
  category: Category;
  className?: string;
}) {
  const meta = categoryMeta[category];
  return <span className={`badge ${meta.badge} ${className}`}>{meta.label}</span>;
}

export function StatusBadge({ status }: { status: BookingStatus }) {
  const styles =
    status === 'confirmed'
      ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
      : 'bg-slate-100 text-slate-600 ring-slate-200';
  return (
    <span className={`badge ${styles}`}>
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${
          status === 'confirmed' ? 'bg-emerald-500' : 'bg-slate-400'
        }`}
      />
      {status === 'confirmed' ? 'Confirmed' : 'Cancelled'}
    </span>
  );
}

export function StateBadge({ soldOut, started }: { soldOut: boolean; started: boolean }) {
  if (!soldOut && !started) return null;
  return (
    <span
      className={`badge ${
        soldOut
          ? 'border-rose-200 bg-rose-50 text-rose-700'
          : 'border-slate-200 bg-white/90 text-slate-700'
      }`}
    >
      {soldOut ? 'Sold out' : 'Started'}
    </span>
  );
}
