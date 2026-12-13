import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { it, expect, vi, afterEach } from 'vitest';
import { Admin } from './pages/Admin';
const event = {
  id: '1',
  code: 'LIVE',
  name: 'Saffron Sessions',
  venue: 'Campus lawns',
  category: 'concert',
  date: '2035-01-10T18:00:00Z',
  price: 499,
  seatsAvailable: 5,
  capacity: 100,
};
function setup() {
  const fetch = vi.fn().mockImplementation(async (url: string, options: RequestInit) => ({
    ok: true,
    status: options.method === 'DELETE' ? 204 : 200,
    json: async () =>
      url.includes('/check-in')
        ? { tickets: 2, event }
        : url.includes('/stats')
          ? { events: 1, ticketsSold: 2, revenue: 998 }
          : url.includes('/all')
            ? { items: [event], total: 1, page: 1, limit: 20 }
            : event,
  }));
  vi.stubGlobal('fetch', fetch);
  render(
    <QueryClientProvider client={new QueryClient()}>
      <Admin notify={vi.fn()} />
    </QueryClientProvider>,
  );
  return fetch;
}
afterEach(() => vi.unstubAllGlobals());
it('validates the create form and saves an event', async () => {
  const fetch = setup();
  await screen.findByText('Saffron Sessions');
  await userEvent.click(screen.getByRole('button', { name: 'Add event' }));
  await userEvent.click(screen.getByRole('button', { name: 'Create event' }));
  expect(screen.getByText('Please enter an event name.')).toBeVisible();
  await userEvent.type(screen.getByLabelText('Event name'), 'New show');
  await userEvent.type(screen.getByLabelText('Event code'), 'NEW-SHOW');
  await userEvent.type(screen.getByLabelText('Venue'), 'Main hall');
  await userEvent.type(screen.getByLabelText('Date and time (your timezone)'), '2035-01-10T18:00');
  await userEvent.clear(screen.getByLabelText('Initial seats'));
  await userEvent.type(screen.getByLabelText('Initial seats'), '50');
  await userEvent.click(screen.getByRole('button', { name: 'Create event' }));
  expect(fetch).toHaveBeenCalledWith(
    expect.stringMatching(/\/events$/),
    expect.objectContaining({ method: 'POST', body: expect.stringContaining('NEW-SHOW') }),
  );
});
it('edits details, adds seats and confirms deletion', async () => {
  const fetch = setup();
  await userEvent.click(await screen.findByRole('button', { name: 'Edit Saffron Sessions' }));
  await userEvent.clear(screen.getByLabelText('Event name'));
  await userEvent.type(screen.getByLabelText('Event name'), 'New title');
  await userEvent.click(screen.getByRole('button', { name: 'Save changes' }));
  expect(fetch).toHaveBeenCalledWith(
    expect.stringContaining('/events/1'),
    expect.objectContaining({ method: 'PUT' }),
  );
  await userEvent.click(screen.getByRole('button', { name: 'Add seats to Saffron Sessions' }));
  await userEvent.type(screen.getByLabelText('Seats to add'), '10');
  await userEvent.click(screen.getByRole('button', { name: 'Confirm seats' }));
  expect(fetch).toHaveBeenCalledWith(
    expect.stringContaining('/events/1/add-seats'),
    expect.objectContaining({ body: '{"seats":10}' }),
  );
  await userEvent.click(screen.getByRole('button', { name: 'Delete Saffron Sessions' }));
  expect(screen.getByRole('dialog')).toBeVisible();
  await userEvent.click(screen.getByRole('button', { name: 'Delete event' }));
  expect(fetch).toHaveBeenCalledWith(
    expect.stringContaining('/events/1'),
    expect.objectContaining({ method: 'DELETE' }),
  );
});
it('submits a ticket QR for admin check-in', async () => {
  const fetch = setup();
  expect(screen.getByRole('button', { name: 'Scan QR with camera' })).toBeVisible();
  await userEvent.type(screen.getByLabelText('QR or booking reference'), 'BOOK-YOUR-SHOW:123');
  await userEvent.click(screen.getByRole('button', { name: 'Check in' }));
  expect(fetch).toHaveBeenCalledWith(
    expect.stringContaining('/bookings/check-in'),
    expect.objectContaining({ method: 'POST', body: '{"reference":"BOOK-YOUR-SHOW:123"}' }),
  );
  expect(await screen.findByRole('status')).toHaveTextContent('Checked in 2 tickets');
});
