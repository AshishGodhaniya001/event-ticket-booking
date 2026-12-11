import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as api from '../api';
import { ToastProvider } from '../components/ui/ToastProvider';
import type { EventItem } from '../types';
import { AdminPage } from './AdminPage';

vi.mock('../api', () => ({
  listEvents: vi.fn(),
  createEvent: vi.fn(),
  updateEvent: vi.fn(),
  deleteEvent: vi.fn(),
  addSeats: vi.fn(),
}));

const mockedList = vi.mocked(api.listEvents);
const mockedCreate = vi.mocked(api.createEvent);
const mockedUpdate = vi.mocked(api.updateEvent);
const mockedDelete = vi.mocked(api.deleteEvent);
const mockedAddSeats = vi.mocked(api.addSeats);

const event: EventItem = {
  id: 1,
  eventCode: 'LIVE-001',
  name: 'City Lights Live',
  venue: 'Riverside Arena',
  category: 'concert',
  dateTime: '2030-07-18T19:30:00.000Z',
  ticketPrice: 45,
  seatsAvailable: 120,
};

function renderAdmin() {
  return render(
    <MemoryRouter>
      <ToastProvider>
        <AdminPage />
      </ToastProvider>
    </MemoryRouter>,
  );
}

describe('AdminPage', () => {
  beforeEach(() => {
    mockedList.mockReset();
    mockedCreate.mockReset();
    mockedUpdate.mockReset();
    mockedDelete.mockReset();
    mockedAddSeats.mockReset();
    mockedList.mockResolvedValue([event]);
    mockedCreate.mockResolvedValue({ ...event, id: 2, name: 'New Show' });
    mockedUpdate.mockResolvedValue({ ...event, name: 'City Lights Encore' });
  });

  it('lists events and opens the create form', async () => {
    const user = userEvent.setup();
    renderAdmin();
    await screen.findAllByText('City Lights Live');

    await user.click(screen.getByRole('button', { name: 'New event' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Create a new event' })).toBeInTheDocument();
  });

  it('validates the create form before calling the API', async () => {
    const user = userEvent.setup();
    renderAdmin();
    await screen.findAllByText('City Lights Live');

    await user.click(screen.getByRole('button', { name: 'New event' }));
    await user.click(screen.getByRole('button', { name: 'Create event' }));

    expect(screen.getByText('Event code is required.')).toBeInTheDocument();
    expect(mockedCreate).not.toHaveBeenCalled();
  });

  it('creates an event with the values from the form', async () => {
    const user = userEvent.setup();
    renderAdmin();
    await screen.findAllByText('City Lights Live');

    await user.click(screen.getByRole('button', { name: 'New event' }));
    await user.type(screen.getByLabelText('Event code'), 'NEW-001');
    await user.type(screen.getByLabelText('Event name'), 'New Show');
    await user.type(screen.getByLabelText('Venue'), 'Main Hall');
    fireEvent.change(screen.getByLabelText('Date and time'), {
      target: { value: '2030-08-01T19:30' },
    });
    await user.type(screen.getByLabelText('Ticket price ($)'), '50');
    await user.type(screen.getByLabelText('Seats available'), '100');
    await user.click(screen.getByRole('button', { name: 'Create event' }));

    await waitFor(() =>
      expect(mockedCreate).toHaveBeenCalledWith({
        eventCode: 'NEW-001',
        name: 'New Show',
        venue: 'Main Hall',
        category: 'concert',
        dateTime: new Date('2030-08-01T19:30').toISOString(),
        ticketPrice: 50,
        seatsAvailable: 100,
      }),
    );
    await waitFor(() => expect(mockedList).toHaveBeenCalledTimes(2));
  });

  it('updates an event with the values from the edit form', async () => {
    const user = userEvent.setup();
    renderAdmin();
    await screen.findAllByText('City Lights Live');

    await user.click(screen.getByRole('button', { name: 'Edit City Lights Live' }));
    const dialog = await screen.findByRole('dialog');
    const name = within(dialog).getByLabelText('Event name');
    await user.clear(name);
    await user.type(name, 'City Lights Encore');
    await user.click(within(dialog).getByRole('button', { name: 'Save changes' }));

    await waitFor(() =>
      expect(mockedUpdate).toHaveBeenCalledWith(1, expect.objectContaining({ name: 'City Lights Encore' })),
    );
    await waitFor(() => expect(mockedList).toHaveBeenCalledTimes(2));
  });

  it('deletes an event only after confirmation', async () => {
    const user = userEvent.setup();
    mockedDelete.mockResolvedValue(undefined);
    renderAdmin();
    await screen.findAllByText('City Lights Live');

    await user.click(screen.getByRole('button', { name: 'Delete City Lights Live' }));
    const dialog = await screen.findByRole('dialog');
    expect(mockedDelete).not.toHaveBeenCalled();

    await user.click(within(dialog).getByRole('button', { name: 'Yes, delete event' }));
    await waitFor(() => expect(mockedDelete).toHaveBeenCalledWith(event.id));
  });

  it('adds seats through the add seats dialog', async () => {
    const user = userEvent.setup();
    mockedAddSeats.mockResolvedValue({ ...event, seatsAvailable: 145 });
    renderAdmin();
    await screen.findAllByText('City Lights Live');

    await user.click(screen.getByRole('button', { name: 'Add seats to City Lights Live' }));
    const dialog = await screen.findByRole('dialog');
    const input = within(dialog).getByLabelText('Seats to add');
    await user.clear(input);
    await user.type(input, '25');
    await user.click(within(dialog).getByRole('button', { name: 'Add seats' }));

    await waitFor(() => expect(mockedAddSeats).toHaveBeenCalledWith(event.id, 25));
    await waitFor(() => expect(mockedList).toHaveBeenCalledTimes(2));
  });
});
