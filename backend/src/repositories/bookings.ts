import { Booking, Event } from '@prisma/client';
import { db } from './database';
export interface BookingRepository {
  get(id: string): Promise<(Booking & { event: Event }) | null>;
  cancel(booking: Booking, now: Date): Promise<Booking | null>;
  list(userId: string): Promise<(Booking & { event: Event })[]>;
  book(event: Event, userId: string, tickets: number, now: Date): Promise<Booking | null>;
}
export class PrismaBookings implements BookingRepository {
  get(id: string) {
    return db.booking.findUnique({ where: { id }, include: { event: true } });
  }
  async cancel(booking: Booking, now: Date) {
    return db.$transaction(async (tx) => {
      const changed = await tx.booking.updateMany({
        where: { id: booking.id, status: 'CONFIRMED', event: { date: { gt: now } } },
        data: { status: 'CANCELLED' },
      });
      if (!changed.count) return null;
      await tx.event.update({
        where: { id: booking.eventId },
        data: { seatsAvailable: { increment: booking.tickets } },
      });
      return tx.booking.findUniqueOrThrow({ where: { id: booking.id } });
    });
  }
  list(userId: string) {
    return db.booking.findMany({
      where: { userId },
      include: { event: true },
      orderBy: { createdAt: 'desc' },
    });
  }
  async book(event: Event, userId: string, tickets: number, now: Date) {
    return db.$transaction(async (tx) => {
      // PostgreSQL rechecks this predicate after waiting for a concurrent row lock.
      const changed = await tx.event.updateMany({
        where: {
          id: event.id,
          seatsAvailable: { gte: tickets },
          date: { gt: now },
          pricePaise: event.pricePaise,
        },
        data: { seatsAvailable: { decrement: tickets } },
      });
      if (!changed.count) return null;
      return tx.booking.create({
        data: {
          eventId: event.id,
          userId,
          tickets,
          unitPricePaise: event.pricePaise,
          totalPaise: BigInt(event.pricePaise) * BigInt(tickets),
          createdAt: now,
        },
      });
    });
  }
}
