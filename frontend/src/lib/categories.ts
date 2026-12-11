import type { Category } from '../types';

interface CategoryMeta {
  label: string;
  badge: string;
  gradient: string;
  soft: string;
}

export const CATEGORIES: Category[] = ['concert', 'conference', 'sports', 'theatre'];

export const categoryMeta: Record<Category, CategoryMeta> = {
  concert: {
    label: 'Concert',
    badge: 'bg-rose-50 text-rose-700 ring-rose-200',
    gradient: 'from-rose-500 via-fuchsia-500 to-orange-400',
    soft: 'bg-rose-100 text-rose-800',
  },
  conference: {
    label: 'Conference',
    badge: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
    gradient: 'from-indigo-500 via-blue-500 to-cyan-400',
    soft: 'bg-indigo-100 text-indigo-800',
  },
  sports: {
    label: 'Sports',
    badge: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    gradient: 'from-emerald-500 via-teal-500 to-lime-400',
    soft: 'bg-emerald-100 text-emerald-800',
  },
  theatre: {
    label: 'Theatre',
    badge: 'bg-amber-50 text-amber-800 ring-amber-200',
    gradient: 'from-amber-500 via-orange-500 to-rose-400',
    soft: 'bg-amber-100 text-amber-900',
  },
};

export const categoryLabel = (category: string): string =>
  categoryMeta[category as Category]?.label ?? category;
