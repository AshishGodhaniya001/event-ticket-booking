export type Category = 'concert' | 'conference' | 'sports' | 'theatre';

export type Role = 'user' | 'admin';

export interface User {
  id: number;
  email: string;
  role: Role;
}

export interface EventItem {
  id: number;
  eventCode: string;
  name: string;
  venue: string;
  category: Category;
  dateTime: string;
  ticketPrice: number;
  seatsAvailable: number;
}

export type EventInput = Omit<EventItem, 'id'>;

export type BookingStatus = 'confirmed' | 'cancelled';

export interface Booking {
  id: number;
  userId: number;
  eventId: number;
  tickets: number;
  totalPrice: number;
  bookedAt: string;
  status: BookingStatus;
  eventName: string;
  venue: string;
  dateTime: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface RegisterResponse {
  id: number;
  email: string;
  role: Role;
}
