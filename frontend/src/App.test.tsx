import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as api from './api';
import App from './App';

vi.mock('./api', () => ({
  login: vi.fn(),
  register: vi.fn(),
  listEvents: vi.fn(),
  searchEvents: vi.fn(),
  createEvent: vi.fn(),
  updateEvent: vi.fn(),
  deleteEvent: vi.fn(),
  addSeats: vi.fn(),
  bookEvent: vi.fn(),
  listMyBookings: vi.fn(),
  cancelBooking: vi.fn(),
}));

const mockedList = vi.mocked(api.listEvents);
const mockedBookings = vi.mocked(api.listMyBookings);

function signIn(role: 'user' | 'admin') {
  window.localStorage.setItem('eventide.token', 'test-token');
  window.localStorage.setItem(
    'eventide.user',
    JSON.stringify({ id: 1, email: role === 'admin' ? 'admin@example.com' : 'sam@example.com', role }),
  );
}

function renderApp(route: string) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <App />
    </MemoryRouter>,
  );
}

describe('App routing and access control', () => {
  beforeEach(() => {
    mockedList.mockReset();
    mockedBookings.mockReset();
    mockedList.mockResolvedValue([]);
    mockedBookings.mockResolvedValue([]);
  });

  it('redirects unauthenticated visitors to the login page', async () => {
    renderApp('/bookings');

    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('redirects non-admin users away from the admin console', async () => {
    signIn('user');
    renderApp('/admin');

    expect(
      await screen.findByRole('heading', { name: 'Upcoming events' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Manage events' })).not.toBeInTheDocument();
  });

  it('shows the admin console to admin users', async () => {
    signIn('admin');
    renderApp('/admin');

    expect(await screen.findByRole('heading', { name: 'Manage events' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Admin' })).toBeInTheDocument();
  });

  it('signs the user out and returns to the login page', async () => {
    const user = userEvent.setup();
    signIn('user');
    renderApp('/');
    await screen.findByRole('heading', { name: 'Upcoming events' });

    await user.click(screen.getByRole('button', { name: 'Sign out' }));

    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
    await waitFor(() => expect(window.localStorage.getItem('eventide.token')).toBeNull());
  });

  it('renders the not found page for unknown routes', async () => {
    signIn('user');
    renderApp('/does-not-exist');

    expect(await screen.findByText('This page has left the venue')).toBeInTheDocument();
  });
});
