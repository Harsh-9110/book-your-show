import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { it, expect, vi, afterEach } from 'vitest';
import { MyBookings } from './pages/MyBookings';
const event = {
  id: '1',
  code: 'LIVE',
  name: 'Saffron Sessions',
  venue: 'Campus lawns',
  category: 'concert',
  date: '2035-01-10T18:00:00Z',
  price: 499,
  seatsAvailable: 2,
  capacity: 100,
};
const booking = {
  id: 'B1',
  userId: 'u1',
  eventId: '1',
  tickets: 2,
  unitPrice: 499,
  totalPrice: 998,
  createdAt: '2034-01-01T00:00:00Z',
  status: 'CONFIRMED',
  event,
};
afterEach(() => vi.unstubAllGlobals());
it('confirms cancellation and updates booking history', async () => {
  let cancelled = false;
  const fetch = vi.fn().mockImplementation(async (url: string) => {
    if (url.includes('/cancel')) cancelled = true;
    return {
      ok: true,
      status: 200,
      json: async () =>
        url.includes('/cancel')
          ? { ...booking, status: 'CANCELLED' }
          : [{ ...booking, status: cancelled ? 'CANCELLED' : 'CONFIRMED' }],
    };
  });
  vi.stubGlobal('fetch', fetch);
  const notify = vi.fn();
  render(
    <MemoryRouter>
      <QueryClientProvider client={new QueryClient()}>
        <MyBookings onTicket={vi.fn()} notify={notify} />
      </QueryClientProvider>
    </MemoryRouter>,
  );
  await userEvent.click(await screen.findByRole('button', { name: 'Cancel booking' }));
  expect(screen.getByRole('dialog')).toBeVisible();
  await userEvent.click(screen.getByRole('button', { name: 'Yes, cancel booking' }));
  expect(await screen.findByText('Cancelled')).toBeVisible();
  expect(notify).toHaveBeenCalledWith(expect.stringContaining('cancelled'));
  expect(fetch).toHaveBeenCalledWith(
    expect.stringContaining('/bookings/B1/cancel'),
    expect.any(Object),
  );
});
it('explains why a past booking cannot be cancelled', async () => {
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => [{ ...booking, event: { ...event, date: '2020-01-01T00:00:00Z' } }],
      }),
  );
  render(
    <MemoryRouter>
      <QueryClientProvider client={new QueryClient()}>
        <MyBookings onTicket={vi.fn()} notify={vi.fn()} />
      </QueryClientProvider>
    </MemoryRouter>,
  );
  expect(await screen.findByRole('button', { name: 'Event already started' })).toBeDisabled();
});
