import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { EventItem } from '../types';
import { EventCard } from './EventCard';

const NOW = new Date('2030-06-01T12:00:00.000Z').getTime();

const makeEvent = (overrides: Partial<EventItem> = {}): EventItem => ({
  id: 1,
  eventCode: 'LIVE-001',
  name: 'City Lights Live',
  venue: 'Riverside Arena',
  category: 'concert',
  dateTime: '2030-07-18T19:30:00.000Z',
  ticketPrice: 45,
  seatsAvailable: 120,
  ...overrides,
});

describe('EventCard book button', () => {
  it('enables booking for an upcoming event with seats and opens the modal callback', async () => {
    const user = userEvent.setup();
    const onBook = vi.fn();
    const event = makeEvent();
    render(<EventCard event={event} now={NOW} onBook={onBook} />);

    const bookButton = screen.getByRole('button', { name: /book tickets for city lights live/i });
    expect(bookButton).toBeEnabled();

    await user.click(bookButton);
    expect(onBook).toHaveBeenCalledWith(event);
  });

  it('disables booking when the event is sold out', async () => {
    const user = userEvent.setup();
    const onBook = vi.fn();
    render(<EventCard event={makeEvent({ seatsAvailable: 0 })} now={NOW} onBook={onBook} />);

    expect(screen.getByText('Sold out')).toBeInTheDocument();
    const bookButton = screen.getByRole('button', { name: /book tickets for/i });
    expect(bookButton).toBeDisabled();

    await user.click(bookButton);
    expect(onBook).not.toHaveBeenCalled();
  });

  it('disables booking when the event has already started', async () => {
    const user = userEvent.setup();
    const onBook = vi.fn();
    render(
      <EventCard event={makeEvent({ dateTime: '2030-05-01T19:30:00.000Z' })} now={NOW} onBook={onBook} />,
    );

    expect(screen.getByText('Started')).toBeInTheDocument();
    const bookButton = screen.getByRole('button', { name: /book tickets for/i });
    expect(bookButton).toBeDisabled();

    await user.click(bookButton);
    expect(onBook).not.toHaveBeenCalled();
  });

  it('prefers the sold out badge when an event is both sold out and started', () => {
    render(
      <EventCard
        event={makeEvent({ seatsAvailable: 0, dateTime: '2030-05-01T19:30:00.000Z' })}
        now={NOW}
        onBook={vi.fn()}
      />,
    );

    expect(screen.getByText('Sold out')).toBeInTheDocument();
    expect(screen.queryByText('Started')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /book tickets for/i })).toBeDisabled();
  });
});
