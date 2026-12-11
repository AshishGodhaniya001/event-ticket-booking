import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as api from '../api';
import type { EventItem } from '../types';
import { BookingModal } from './BookingModal';
import { ToastProvider } from './ui/ToastProvider';

vi.mock('../api', () => ({
  bookEvent: vi.fn(),
}));

const mockedBook = vi.mocked(api.bookEvent);

const event: EventItem = {
  id: 7,
  eventCode: 'LIVE-001',
  name: 'City Lights Live',
  venue: 'Riverside Arena',
  category: 'concert',
  dateTime: '2030-07-18T19:30:00.000Z',
  ticketPrice: 45,
  seatsAvailable: 5,
};

function renderModal(onBooked = vi.fn()) {
  render(
    <ToastProvider>
      <BookingModal event={event} onClose={vi.fn()} onBooked={onBooked} />
    </ToastProvider>,
  );
  return onBooked;
}

describe('BookingModal', () => {
  beforeEach(() => {
    mockedBook.mockReset();
  });

  it('updates the total as the ticket count changes', async () => {
    const user = userEvent.setup();
    renderModal();

    expect(screen.getAllByText('$45.00').length).toBeGreaterThan(0);

    await user.click(screen.getByRole('button', { name: 'Increase ticket count' }));
    expect(screen.getAllByText('$90.00').length).toBeGreaterThan(0);
    expect(screen.getByLabelText('Number of tickets')).toHaveValue(2);
  });

  it('blocks invalid counts and keeps the confirm button disabled', async () => {
    const user = userEvent.setup();
    renderModal();

    const input = screen.getByLabelText('Number of tickets');
    await user.clear(input);
    await user.type(input, '0');

    expect(screen.getByText('Choose a whole number between 1 and 5.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /confirm/i })).toBeDisabled();
  });

  it('books the selected number of tickets and reports the booking', async () => {
    const user = userEvent.setup();
    const booking = {
      id: 21,
      userId: 1,
      eventId: event.id,
      tickets: 3,
      totalPrice: 135,
      bookedAt: '2030-05-01T10:00:00.000Z',
      status: 'confirmed' as const,
      eventName: event.name,
      venue: event.venue,
      dateTime: event.dateTime,
    };
    mockedBook.mockResolvedValue(booking);
    const onBooked = renderModal();

    const input = screen.getByLabelText('Number of tickets');
    await user.clear(input);
    await user.type(input, '3');
    await user.click(screen.getByRole('button', { name: /confirm/i }));

    expect(mockedBook).toHaveBeenCalledWith(event.id, 3);
    expect(onBooked).toHaveBeenCalledWith(booking);
  });
});
