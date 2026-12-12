import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { it, expect, vi, afterEach } from 'vitest';
import { BookingSheet } from './components/BookingSheet';
const event = {
  id: '1',
  code: 'LIVE',
  name: 'Saffron Sessions',
  venue: 'Campus lawns',
  category: 'concert' as const,
  date: '2035-01-10T18:00:00Z',
  price: 499,
  seatsAvailable: 2,
  capacity: 100,
};
afterEach(() => vi.unstubAllGlobals());
it('bounds the ticket stepper and confirms the live total', async () => {
  const fetch = vi
    .fn()
    .mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({ id: 'B1', tickets: 2, totalPrice: 998 }),
    });
  vi.stubGlobal('fetch', fetch);
  const onSuccess = vi.fn();
  render(<BookingSheet event={event} onClose={vi.fn()} onSuccess={onSuccess} />);
  expect(screen.getByRole('button', { name: 'Fewer tickets' })).toBeDisabled();
  await userEvent.click(screen.getByRole('button', { name: 'More tickets' }));
  expect(screen.getByRole('button', { name: 'More tickets' })).toBeDisabled();
  expect(within(screen.getByTestId('booking-total')).getByText('₹998')).toBeVisible();
  await userEvent.click(screen.getByRole('button', { name: /confirm booking/i }));
  expect(fetch).toHaveBeenCalledWith(
    expect.stringContaining('/events/1/book'),
    expect.objectContaining({ body: '{"tickets":2}' }),
  );
  expect(onSuccess).toHaveBeenCalledWith(expect.objectContaining({ id: 'B1', event }));
});
it('explains a booking conflict and keeps the sheet open', async () => {
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValue({
        ok: false,
        status: 409,
        json: async () => ({
          error: { code: 'CONFLICT', message: 'Seats just changed. Please refresh and try again.' },
        }),
      }),
  );
  render(<BookingSheet event={event} onClose={vi.fn()} onSuccess={vi.fn()} />);
  await userEvent.click(screen.getByRole('button', { name: /confirm booking/i }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Seats just changed');
  expect(screen.getByRole('dialog')).toBeVisible();
});
it('closes with Escape and explains sold-out availability', async () => {
  const close = vi.fn();
  render(
    <BookingSheet event={{ ...event, seatsAvailable: 0 }} onClose={close} onSuccess={vi.fn()} />,
  );
  expect(screen.getByRole('button', { name: 'Sold out' })).toBeDisabled();
  await userEvent.keyboard('{Escape}');
  expect(close).toHaveBeenCalled();
});
