import type { Booking, EventItem } from '../types';

export const isEventStarted = (dateTime: string, now: number = Date.now()): boolean => {
  const start = Date.parse(dateTime);
  return Number.isNaN(start) ? false : start <= now;
};

export const isSoldOut = (event: Pick<EventItem, 'seatsAvailable'>): boolean =>
  event.seatsAvailable <= 0;

export const isEventBookable = (event: EventItem, now: number = Date.now()): boolean =>
  !isSoldOut(event) && !isEventStarted(event.dateTime, now);

export const canCancelBooking = (
  booking: Pick<Booking, 'status' | 'dateTime'>,
  now: number = Date.now(),
): boolean => booking.status === 'confirmed' && !isEventStarted(booking.dateTime, now);

export const seatsTone = (seatsAvailable: number): 'danger' | 'warning' | 'ok' => {
  if (seatsAvailable <= 0) return 'danger';
  if (seatsAvailable <= 25) return 'warning';
  return 'ok';
};
