import { render, screen } from '@testing-library/react';
import { it, expect, vi } from 'vitest';
import { DigitalTicket } from './components/DigitalTicket';
import { calendarFile } from './lib/calendar';
const event = {
  id: '1',
  code: 'LIVE',
  name: 'Music, live; tonight',
  venue: 'Campus\nHall',
  category: 'concert' as const,
  date: '2035-01-10T18:00:00Z',
  price: 499,
  seatsAvailable: 2,
  capacity: 100,
};
const booking = {
  id: 'abc-123',
  userId: 'u1',
  eventId: '1',
  tickets: 2,
  unitPrice: 499,
  totalPrice: 998,
  createdAt: '2034-01-01T00:00:00Z',
  status: 'CONFIRMED' as const,
  event,
};
it('displays the real reference, QR and calendar download', () => {
  render(
    <DigitalTicket
      booking={{ ...booking, event: { ...event, address: '12 College Road, Bengaluru, India' } }}
      onClose={vi.fn()}
    />,
  );
  expect(screen.getByText('abc-123')).toBeVisible();
  expect(screen.getByTitle('Booking reference QR code')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /add to calendar/i })).toHaveAttribute(
    'download',
    'book-your-show-abc-123.ics',
  );
  expect(screen.getByRole('link', { name: /get directions/i })).toHaveAttribute(
    'href',
    expect.stringContaining('destination=12%20College%20Road%2C%20Bengaluru%2C%20India'),
  );
});
it('exports UTC calendar times and escapes event text', () => {
  const ics = calendarFile(booking);
  expect(ics).toContain('DTSTART:20350110T180000Z');
  expect(ics).toContain('SUMMARY:Music\\, live\\; tonight');
  expect(ics).toContain('LOCATION:Campus\\nHall');
  expect(ics).toContain('UID:abc-123@book-your-show');
  expect(ics).toContain('\r\n');
});
