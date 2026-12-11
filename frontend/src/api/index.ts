import type {
  AuthResponse,
  Booking,
  EventInput,
  EventItem,
  RegisterResponse,
  User,
} from '../types';
import request from './client';

export interface EventSearchParams {
  name?: string;
  venue?: string;
  category?: string;
  from?: string;
  to?: string;
  minPrice?: number;
  maxPrice?: number;
}

export const login = (email: string, password: string): Promise<AuthResponse> =>
  request<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: { email, password },
  });

export const register = (email: string, password: string): Promise<RegisterResponse> =>
  request<RegisterResponse>('/api/auth/register', {
    method: 'POST',
    body: { email, password },
  });

export const listEvents = (): Promise<EventItem[]> => request<EventItem[]>('/api/events');

export const searchEvents = (params: EventSearchParams): Promise<EventItem[]> => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      query.set(key, String(value));
    }
  });
  const suffix = query.toString() ? `?${query.toString()}` : '';
  return request<EventItem[]>(`/api/events/search${suffix}`);
};

export const createEvent = (input: EventInput): Promise<EventItem> =>
  request<EventItem>('/api/events', { method: 'POST', body: input });

export const updateEvent = (id: number, input: EventInput): Promise<EventItem> =>
  request<EventItem>(`/api/events/${id}`, { method: 'PUT', body: input });

export const deleteEvent = (id: number): Promise<void> =>
  request<void>(`/api/events/${id}`, { method: 'DELETE' });

export const addSeats = (id: number, seats: number): Promise<EventItem> =>
  request<EventItem>(`/api/events/${id}/add-seats`, {
    method: 'POST',
    body: { seats },
  });

export const bookEvent = (id: number, tickets: number): Promise<Booking> =>
  request<Booking>(`/api/events/${id}/book`, {
    method: 'POST',
    body: { tickets },
  });

export const listMyBookings = (): Promise<Booking[]> =>
  request<Booking[]>('/api/bookings/me');

export const cancelBooking = (id: number): Promise<Booking> =>
  request<Booking>(`/api/bookings/${id}/cancel`, { method: 'POST' });

export type { User };
