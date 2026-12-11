import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as api from '../api';
import { ToastProvider } from '../components/ui/ToastProvider';
import type { Booking } from '../types';
import { MyBookingsPage } from './MyBookingsPage';

vi.mock('../api', () => ({
  listMyBookings: vi.fn(),
  cancelBooking: vi.fn(),
}));

const mockedList = vi.mocked(api.listMyBookings);
const mockedCancel = vi.mocked(api.cancelBooking);

const FUTURE = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
const PAST = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

const bookings: Booking[] = [
  {
    id: 1,
    userId: 9,
    eventId: 10,
    tickets: 2,
    totalPrice: 90,
    bookedAt: '2030-05-01T10:00:00.000Z',
    status: 'confirmed',
    eventName: 'Future Fest',
    venue: 'Riverside Arena',
    dateTime: FUTURE,
  },
  {
    id: 2,
    userId: 9,
    eventId: 11,
    tickets: 1,
    totalPrice: 45,
    bookedAt: '2030-04-01T10:00:00.000Z',
    status: 'confirmed',
    eventName: 'Past Gala',
    venue: 'Old Theatre',
    dateTime: PAST,
  },
  {
    id: 3,
    userId: 9,
    eventId: 12,
    tickets: 3,
    totalPrice: 135,
    bookedAt: '2030-03-01T10:00:00.000Z',
    status: 'cancelled',
    eventName: 'Cancelled Concert',
    venue: 'City Hall',
    dateTime: FUTURE,
  },
];

function renderPage() {
  return render(
    <MemoryRouter>
      <ToastProvider>
        <MyBookingsPage />
      </ToastProvider>
    </MemoryRouter>,
  );
}

const cardFor = (eventName: string) => screen.getByText(eventName).closest('article') as HTMLElement;

describe('MyBookingsPage cancel visibility', () => {
  beforeEach(() => {
    mockedList.mockReset();
    mockedCancel.mockReset();
    mockedList.mockResolvedValue(bookings);
  });

  it('shows Cancel only for confirmed bookings whose event has not started', async () => {
    renderPage();
    await screen.findByText('Future Fest');

    expect(
      within(cardFor('Future Fest')).getByRole('button', { name: 'Cancel booking' }),
    ).toBeInTheDocument();
    expect(
      within(cardFor('Past Gala')).queryByRole('button', { name: 'Cancel booking' }),
    ).not.toBeInTheDocument();
    expect(
      within(cardFor('Cancelled Concert')).queryByRole('button', { name: 'Cancel booking' }),
    ).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Cancel booking' })).toHaveLength(1);
  });

  it('asks for confirmation before cancelling and only then calls the API', async () => {
    const user = userEvent.setup();
    mockedCancel.mockResolvedValue({
      ...bookings[0],
      status: 'cancelled',
    });
    renderPage();
    await screen.findByText('Future Fest');

    await user.click(
      within(cardFor('Future Fest')).getByRole('button', { name: 'Cancel booking' }),
    );

    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText('Cancel this booking?')).toBeInTheDocument();
    expect(mockedCancel).not.toHaveBeenCalled();

    await user.click(
      within(dialog).getByRole('button', { name: 'Yes, cancel booking' }),
    );

    await waitFor(() => expect(mockedCancel).toHaveBeenCalledWith(bookings[0].id));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => {
      expect(
        within(cardFor('Future Fest')).queryByRole('button', { name: 'Cancel booking' }),
      ).not.toBeInTheDocument();
    });
  });

  it('shows an empty state when the user has no bookings', async () => {
    mockedList.mockResolvedValue([]);
    renderPage();

    expect(await screen.findByText('No bookings yet')).toBeInTheDocument();
  });
});
