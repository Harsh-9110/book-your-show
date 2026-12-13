import { publicEvent } from './events';
import { z } from 'zod';
import { AppError } from '../errors';
import { Booking } from '@prisma/client';
import { BookingRepository } from '../repositories/bookings';
import { EventRepository } from '../repositories/events';
import { Clock } from '../clock';
export const publicBooking = ({
  unitPricePaise,
  totalPaise,
  idempotencyKey: _key,
  checkedInBy: _admin,
  ...booking
}: Booking) => ({
  ...booking,
  unitPrice: unitPricePaise / 100,
  totalPrice: Number(totalPaise) / 100,
});
export class BookingService {
  constructor(
    private bookings: BookingRepository,
    private events: EventRepository,
    private clock: Clock,
  ) {}
  async cancel(id: string, userId: string) {
    const booking = await this.bookings.get(id);
    if (!booking)
      throw new AppError(404, 'NOT_FOUND', 'Booking not found. Please check My bookings.');
    if (booking.userId !== userId)
      throw new AppError(403, 'FORBIDDEN', 'Only the person who booked can cancel these tickets.');
    if (booking.event.date <= this.clock.now())
      throw new AppError(
        409,
        'EVENT_STARTED',
        'This event has started. Tickets can no longer be cancelled.',
      );
    if (booking.status === 'CANCELLED')
      throw new AppError(409, 'ALREADY_CANCELLED', 'This booking is already cancelled.');
    if (booking.checkedInAt)
      throw new AppError(409, 'ALREADY_USED', 'Checked-in tickets cannot be cancelled.');
    const cancelled = await this.bookings.cancel(booking, this.clock.now());
    if (!cancelled)
      throw new AppError(409, 'CONFLICT', 'This booking changed. Please refresh My bookings.');
    return publicBooking(cancelled);
  }
  async list(userId: string) {
    return (await this.bookings.list(userId)).map((b) => ({
      ...publicBooking(b),
      event: publicEvent(b.event),
    }));
  }
  async book(eventId: string, userId: string, raw: unknown, key?: string) {
    if (key !== undefined && !/^[A-Za-z0-9_-]{16,128}$/.test(key))
      throw new AppError(
        422,
        'VALIDATION',
        'Idempotency-Key must be 16–128 letters, numbers, underscores or hyphens.',
      );
    const input = z
      .object({ tickets: z.number().int().min(1).max(1000000) })
      .strict()
      .parse(raw);
    if (key) {
      const previous = await this.bookings.byKey(userId, key);
      if (previous) return this.replay(previous, eventId, input.tickets);
    }
    const event = await this.events.get(eventId);
    if (!event) throw new AppError(404, 'NOT_FOUND', 'Event not found. Please return to Explore.');
    if (event.date <= this.clock.now())
      throw new AppError(
        409,
        'EVENT_STARTED',
        'This event has already started. Choose an upcoming event.',
      );
    // With a key, the first request may still be committing its last seat.
    // Let the transaction wait for it, then look up the key before rejecting.
    if (input.tickets > event.seatsAvailable && !key)
      throw new AppError(
        409,
        'SOLD_OUT',
        'There are not enough seats left. Please choose fewer tickets.',
      );
    const result = await this.bookings.book(event, userId, input.tickets, this.clock.now(), key);
    if (!result)
      throw new AppError(
        409,
        'CONFLICT',
        'Seats or event details just changed. Please refresh and try again.',
      );
    if (!result.created) return this.replay(result.booking, eventId, input.tickets);
    return { booking: publicBooking(result.booking), replayed: false };
  }
  private replay(booking: Booking, eventId: string, tickets: number) {
    if (booking.eventId !== eventId || booking.tickets !== tickets)
      throw new AppError(
        409,
        'IDEMPOTENCY_CONFLICT',
        'This request key was already used for different booking details.',
      );
    return { booking: publicBooking(booking), replayed: true };
  }
  async checkIn(reference: string, adminId: string) {
    const id = reference.startsWith('BOOK-YOUR-SHOW:')
      ? reference.slice('BOOK-YOUR-SHOW:'.length)
      : reference;
    if (!/^[0-9a-f-]{36}$/i.test(id))
      throw new AppError(422, 'VALIDATION', 'Enter a valid booking QR reference.');
    const booking = await this.bookings.get(id);
    if (!booking) throw new AppError(404, 'NOT_FOUND', 'Booking not found.');
    if (booking.status === 'CANCELLED')
      throw new AppError(409, 'ALREADY_CANCELLED', 'Cancelled tickets cannot be checked in.');
    if (booking.checkedInAt)
      throw new AppError(409, 'ALREADY_USED', 'These tickets were already checked in.');
    const updated = await this.bookings.checkIn(id, adminId, this.clock.now());
    if (!updated) throw new AppError(409, 'ALREADY_USED', 'These tickets were already checked in.');
    return { ...publicBooking(updated), event: publicEvent(booking.event) };
  }
}
