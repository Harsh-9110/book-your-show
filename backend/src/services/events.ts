import { z } from 'zod';
import { AppError } from '../errors';
import { Event } from '@prisma/client';
import { EventRepository } from '../repositories/events';
export const categories = ['concert', 'conference', 'sports', 'theatre', 'festival'] as const;
export const eventSchema = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9-]{3,20}$/, 'Use 3–20 letters, numbers or hyphens'),
    name: z.string().trim().min(1).max(120),
    venue: z.string().trim().min(1).max(160),
    address: z.string().trim().min(8).max(300).nullable().optional(),
    category: z.enum(categories),
    date: z.iso.datetime({ offset: true }),
    price: z
      .number()
      .min(0)
      .max(100000)
      .refine(
        (n) => Math.abs(n * 100 - Math.round(n * 100)) < 0.000001,
        'Use at most two decimal places',
      ),
    seatsAvailable: z.number().int().min(0).max(1000000),
  })
  .strict();
export type EventInput = z.infer<typeof eventSchema>;
export const publicEvent = ({ pricePaise, ...event }: Event) => ({
  ...event,
  price: pricePaise / 100,
});
export class EventService {
  constructor(private events: EventRepository) {}
  async stats() {
    const { revenuePaise, ...stats } = await this.events.stats();
    return { ...stats, revenue: Number(revenuePaise) / 100 };
  }
  async all(raw: unknown) {
    const { page, limit } = z
      .object({
        page: z.coerce.number().int().min(1).default(1),
        limit: z.coerce.number().int().min(1).max(100).default(20),
      })
      .strict()
      .parse(raw);
    const result = await this.events.search(
      {},
      [{ date: 'desc' }, { id: 'asc' }],
      (page - 1) * limit,
      limit,
    );
    return { ...result, items: result.items.map(publicEvent), page, limit };
  }
  async addSeats(id: string, raw: unknown) {
    const { seats } = z
      .object({ seats: z.number().int().min(1).max(1000000) })
      .strict()
      .parse(raw);
    if (!(await this.events.get(id)))
      throw new AppError(404, 'NOT_FOUND', 'Event not found. Please return to Explore.');
    return publicEvent(
      await this.events.update(id, {
        seatsAvailable: { increment: seats },
        capacity: { increment: seats },
      }),
    );
  }
  async remove(id: string) {
    if (!(await this.events.get(id)))
      throw new AppError(404, 'NOT_FOUND', 'Event not found. Please return to Explore.');
    if (await this.events.hasBookings(id))
      throw new AppError(
        409,
        'HAS_BOOKINGS',
        'This event has booking history and cannot be deleted.',
      );
    await this.events.remove(id);
  }
  async update(id: string, raw: unknown) {
    const input = eventSchema.parse(raw);
    if (!(await this.events.get(id)))
      throw new AppError(404, 'NOT_FOUND', 'Event not found. Please return to Explore.');
    const duplicate = await this.events.byCode(input.code);
    if (duplicate && duplicate.id !== id)
      throw new AppError(
        409,
        'CONFLICT',
        'That event code is already in use. Please choose another.',
      );
    const { price, date, seatsAvailable: _seats, ...rest } = input;
    return publicEvent(
      await this.events.update(id, {
        ...rest,
        date: new Date(date),
        pricePaise: Math.round(price * 100),
      }),
    );
  }
  async create(raw: unknown) {
    const input = eventSchema.parse(raw);
    if (await this.events.byCode(input.code))
      throw new AppError(
        409,
        'CONFLICT',
        'That event code is already in use. Please choose another.',
      );
    const { price, date, ...rest } = input;
    return publicEvent(
      await this.events.create({
        ...rest,
        code: input.code.trim().toUpperCase(),
        date: new Date(date),
        pricePaise: Math.round(price * 100),
        capacity: input.seatsAvailable,
      }),
    );
  }
}
