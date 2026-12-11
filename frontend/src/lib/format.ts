const dateTimeFormatter = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

const shortDateFormatter = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
});

const bookedDateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

const toDate = (value: string | Date): Date | null => {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

export const formatCurrency = (amount: number): string =>
  currencyFormatter.format(Number.isFinite(amount) ? amount : 0);

export const formatDateTime = (value: string): string => {
  const date = toDate(value);
  return date ? dateTimeFormatter.format(date) : 'Date to be announced';
};

export const formatShortDate = (value: string): string => {
  const date = toDate(value);
  return date ? shortDateFormatter.format(date) : 'TBA';
};

export const formatBookedDate = (value: string): string => {
  const date = toDate(value);
  return date ? bookedDateFormatter.format(date) : '—';
};

export const formatDateTimeInput = (value: string): string => {
  const date = toDate(value);
  if (!date) return '';
  const pad = (part: number) => String(part).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}`;
};

export const dateTimeInputToIso = (value: string): string =>
  value ? new Date(value).toISOString() : '';
