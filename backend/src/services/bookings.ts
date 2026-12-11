import { publicEvent } from './events';
import { z } from 'zod';
import { AppError } from '../errors';
import { Booking } from '@prisma/client';
import { BookingRepository } from '../repositories/bookings';
import { EventRepository } from '../repositories/events';
import { Clock } from '../clock';
export const publicBooking = ({ unitPricePaise, totalPaise, ...booking }: Booking) => ({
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
  async book(eventId: string, userId: string, raw: unknown) {
    const input = z
      .object({ tickets: z.number().int().min(1).max(1000000) })
      .strict()
      .parse(raw);
    const event = await this.events.get(eventId);
    if (!event) throw new AppError(404, 'NOT_FOUND', 'Event not found. Please return to Explore.');
    if (event.date <= this.clock.now())
      throw new AppError(
        409,
        'EVENT_STARTED',
        'This event has already started. Choose an upcoming event.',
      );
    if (input.tickets > event.seatsAvailable)
      throw new AppError(
        409,
        'SOLD_OUT',
        'There are not enough seats left. Please choose fewer tickets.',
      );
    const booking = await this.bookings.book(event, userId, input.tickets, this.clock.now());
    if (!booking)
      throw new AppError(
        409,
        'CONFLICT',
        'Seats or event details just changed. Please refresh and try again.',
      );
    return publicBooking(booking);
  }
}
