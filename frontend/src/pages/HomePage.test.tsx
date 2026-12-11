import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as api from '../api';
import { AuthProvider } from '../auth/AuthContext';
import { ToastProvider } from '../components/ui/ToastProvider';
import type { EventItem } from '../types';
import { HomePage } from './HomePage';

vi.mock('../api', () => ({
  listEvents: vi.fn(),
  searchEvents: vi.fn(),
  bookEvent: vi.fn(),
  login: vi.fn(),
  register: vi.fn(),
}));

const mockedList = vi.mocked(api.listEvents);
const mockedSearch = vi.mocked(api.searchEvents);

const NOW = Date.now();
const upcoming: EventItem = {
  id: 1,
  eventCode: 'LIVE-001',
  name: 'City Lights Live',
  venue: 'Riverside Arena',
  category: 'concert',
  dateTime: new Date(NOW + 7 * 24 * 60 * 60 * 1000).toISOString(),
  ticketPrice: 45,
  seatsAvailable: 120,
};
const soldOut: EventItem = {
  id: 2,
  eventCode: 'SPORT-001',
  name: 'Sold Out Show',
  venue: 'National Stadium',
  category: 'sports',
  dateTime: new Date(NOW + 9 * 24 * 60 * 60 * 1000).toISOString(),
  ticketPrice: 75,
  seatsAvailable: 0,
};

function renderHome() {
  window.localStorage.setItem('eventide.token', 'test-token');
  window.localStorage.setItem(
    'eventide.user',
    JSON.stringify({ id: 1, email: 'sam@example.com', role: 'user' }),
  );
  return render(
    <MemoryRouter>
      <AuthProvider>
        <ToastProvider>
          <HomePage />
        </ToastProvider>
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe('HomePage', () => {
  beforeEach(() => {
    mockedList.mockReset();
    mockedSearch.mockReset();
    mockedList.mockResolvedValue([upcoming, soldOut]);
  });

  it('renders upcoming events and disables booking for sold out events', async () => {
    renderHome();
    await screen.findByText('City Lights Live');

    const availableCard = screen.getByText('City Lights Live').closest('article') as HTMLElement;
    const soldOutCard = screen.getByText('Sold Out Show').closest('article') as HTMLElement;

    expect(
      within(availableCard).getByRole('button', { name: /book tickets for/i }),
    ).toBeEnabled();
    expect(within(soldOutCard).getByText('Sold out')).toBeInTheDocument();
    expect(
      within(soldOutCard).getByRole('button', { name: /book tickets for/i }),
    ).toBeDisabled();
  });

  it('sends the search form filters to /api/events/search', async () => {
    const user = userEvent.setup();
    mockedSearch.mockResolvedValue([upcoming]);
    renderHome();
    await screen.findByText('City Lights Live');

    await user.type(screen.getByLabelText('Event name'), 'City');
    await user.selectOptions(screen.getByLabelText('Category'), 'concert');
    await user.click(screen.getByRole('button', { name: 'Search events' }));

    await waitFor(() =>
      expect(mockedSearch).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'City', category: 'concert' }),
      ),
    );
    expect(await screen.findByText('Matching events')).toBeInTheDocument();
  });

  it('shows an empty state when there are no upcoming events', async () => {
    mockedList.mockResolvedValue([]);
    renderHome();

    expect(await screen.findByText('No upcoming events yet')).toBeInTheDocument();
  });
});
