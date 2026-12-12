import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { it, expect, vi, afterEach } from 'vitest';
import { Explore } from './pages/Explore';
import { EventCard } from './components/EventCard';
import { Event } from './lib/types';
export const event: Event = {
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
afterEach(() => vi.unstubAllGlobals());
it('shows events and applies a name or venue search', async () => {
  const fetch = vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ({ items: [event], total: 1, page: 1, limit: 12 }),
  });
  vi.stubGlobal('fetch', fetch);
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <Explore onBook={vi.fn()} onSmartSearch={vi.fn()} />
    </QueryClientProvider>,
  );
  expect(await screen.findByText('Saffron Sessions')).toBeVisible();
  await userEvent.type(screen.getByRole('searchbox'), 'Campus');
  await userEvent.click(screen.getByRole('button', { name: 'Search events' }));
  expect(fetch).toHaveBeenLastCalledWith(expect.stringContaining('q=Campus'), expect.any(Object));
  expect(screen.getByText('Only 5 left')).toBeVisible();
});
it.each([
  [0, '2035-01-10T18:00:00Z', 'Sold out'],
  [5, '2020-01-01T00:00:00Z', 'Event already started'],
] as const)('explains disabled booking for %s seats', (seats, date, label) => {
  render(<EventCard event={{ ...event, seatsAvailable: seats, date }} onBook={vi.fn()} />);
  expect(screen.getByRole('button', { name: label })).toBeDisabled();
});
it('combines category price date and sort controls and supports the next page', async () => {
  const fetch = vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ({ items: [event], total: 25, page: 1, limit: 12 }),
  });
  vi.stubGlobal('fetch', fetch);
  render(
    <QueryClientProvider client={new QueryClient()}>
      <Explore onBook={vi.fn()} onSmartSearch={vi.fn()} />
    </QueryClientProvider>,
  );
  await screen.findByText('Saffron Sessions');
  await userEvent.click(screen.getByRole('button', { name: 'concert' }));
  expect(fetch).toHaveBeenLastCalledWith(
    expect.stringContaining('category=concert'),
    expect.any(Object),
  );
  await userEvent.click(screen.getByText('More filters'));
  await userEvent.type(screen.getByLabelText('Maximum price'), '500');
  await userEvent.selectOptions(screen.getByLabelText('Sort events'), 'price');
  await userEvent.click(screen.getByRole('button', { name: 'Apply filters' }));
  expect(fetch).toHaveBeenLastCalledWith(
    expect.stringContaining('maxPrice=500'),
    expect.any(Object),
  );
  await userEvent.click(screen.getByRole('button', { name: 'Next page' }));
  expect(fetch).toHaveBeenLastCalledWith(expect.stringContaining('page=2'), expect.any(Object));
});
it('clears removed filters from their inputs so a later submit does not restore them', async () => {
  const fetch = vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ({ items: [event], total: 1, page: 1, limit: 12 }),
  });
  vi.stubGlobal('fetch', fetch);
  render(
    <QueryClientProvider client={new QueryClient()}>
      <Explore
        initialFilters={{ q: 'Campus', maxPrice: 500 }}
        onBook={vi.fn()}
        onSmartSearch={vi.fn()}
      />
    </QueryClientProvider>,
  );
  await screen.findByText('Saffron Sessions');
  await userEvent.click(screen.getByText('More filters'));
  expect(screen.getByRole('searchbox')).toHaveValue('Campus');
  expect(screen.getByLabelText('Maximum price')).toHaveValue(500);
  await userEvent.click(screen.getByRole('button', { name: 'Remove q filter' }));
  expect(screen.getByRole('searchbox')).toHaveValue('');
  await userEvent.click(screen.getByRole('button', { name: 'Remove maxPrice filter' }));
  expect(screen.getByLabelText('Maximum price')).toHaveValue(null);
  await userEvent.click(screen.getByRole('button', { name: 'Apply filters' }));
  expect(fetch.mock.lastCall?.[0]).not.toContain('maxPrice=500');
  expect(fetch.mock.lastCall?.[0]).not.toContain('q=Campus');
});
it('keeps India calendar dates visible when applying other filters', async () => {
  const fetch = vi
    .fn()
    .mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ items: [event], total: 1, page: 1, limit: 12 }),
    });
  vi.stubGlobal('fetch', fetch);
  render(
    <QueryClientProvider client={new QueryClient()}>
      <Explore
        initialFilters={{
          dateFrom: '2035-01-09T18:30:00.000Z',
          dateTo: '2035-01-11T18:29:59.000Z',
        }}
        onBook={vi.fn()}
        onSmartSearch={vi.fn()}
      />
    </QueryClientProvider>,
  );
  await screen.findByText('Saffron Sessions');
  await userEvent.click(screen.getByText('More filters'));
  expect(screen.getByLabelText('From date')).toHaveValue('2035-01-10');
  expect(screen.getByLabelText('To date')).toHaveValue('2035-01-11');
  await userEvent.click(screen.getByRole('button', { name: 'concert' }));
  expect(screen.getByLabelText('From date')).toHaveValue('2035-01-10');
  await userEvent.click(screen.getByRole('button', { name: 'Apply filters' }));
  expect(decodeURIComponent(fetch.mock.lastCall?.[0])).toContain(
    'dateFrom=2035-01-09T18:30:00.000Z',
  );
  await userEvent.click(screen.getByRole('button', { name: 'Remove dateFrom filter' }));
  expect(screen.getByLabelText('From date')).toHaveValue('');
});
