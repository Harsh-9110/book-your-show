import { Booking, Event, Prisma } from '@prisma/client';
import { db } from './database';
type BookingDetails = Booking & { event: Event };
export interface BookingRepository {
  get(id: string): Promise<BookingDetails | null>;
  byKey(userId: string, key: string): Promise<Booking | null>;
  cancel(booking: Booking, now: Date): Promise<Booking | null>;
  list(userId: string): Promise<(Booking & { event: Event })[]>;
  book(
    event: Event,
    userId: string,
    tickets: number,
    now: Date,
    key?: string,
  ): Promise<{ booking: Booking; created: boolean } | null>;
  checkIn(id: string, adminId: string, now: Date): Promise<Booking | null>;
}
export class PrismaBookings implements BookingRepository {
  get(id: string) {
    return db.booking.findUnique({ where: { id }, include: { event: true } });
  }
  byKey(userId: string, key: string) {
    return db.booking.findUnique({
      where: { userId_idempotencyKey: { userId, idempotencyKey: key } },
    });
  }
  async cancel(booking: Booking, now: Date) {
    return db.$transaction(async (tx) => {
      const changed = await tx.booking.updateMany({
        where: {
          id: booking.id,
          status: 'CONFIRMED',
          checkedInAt: null,
          event: { date: { gt: now } },
        },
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
  async book(event: Event, userId: string, tickets: number, now: Date, key?: string) {
    try {
      const result = await db.$transaction(async (tx) => {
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
            idempotencyKey: key,
          },
        });
      });
      if (result) return { booking: result, created: true };
      const existing = key ? await this.byKey(userId, key) : null;
      return existing ? { booking: existing, created: false } : null;
    } catch (error) {
      if (key && error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        const existing = await this.byKey(userId, key);
        if (existing) return { booking: existing, created: false };
      }
      throw error;
    }
  }
  async checkIn(id: string, adminId: string, now: Date) {
    const changed = await db.booking.updateMany({
      where: { id, status: 'CONFIRMED', checkedInAt: null },
      data: { checkedInAt: now, checkedInBy: adminId },
    });
    return changed.count ? db.booking.findUniqueOrThrow({ where: { id } }) : null;
  }
}
