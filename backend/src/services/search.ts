import { z } from 'zod';
import { Prisma } from '@prisma/client';
import { EventRepository } from '../repositories/events';
import { Clock } from '../clock';
import { publicEvent, categories } from './events';
export const filterSchema = z
  .object({
    q: z.string().trim().max(200).optional(),
    name: z.string().trim().max(120).optional(),
    venue: z.string().trim().max(160).optional(),
    category: z.enum(categories).optional(),
    dateFrom: z.iso.datetime({ offset: true }).optional(),
    dateTo: z.iso.datetime({ offset: true }).optional(),
    minPrice: z.coerce.number().min(0).max(100000).optional(),
    maxPrice: z.coerce.number().min(0).max(100000).optional(),
  })
  .strict();
export const searchSchema = filterSchema
  .extend({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(12),
    sort: z.enum(['date', 'price', 'name']).default('date'),
    order: z.enum(['asc', 'desc']).default('asc'),
  })
  .refine(
    (f) => f.minPrice === undefined || f.maxPrice === undefined || f.minPrice <= f.maxPrice,
    'Minimum price must not exceed maximum price',
  )
  .refine(
    (f) => !f.dateFrom || !f.dateTo || new Date(f.dateFrom) <= new Date(f.dateTo),
    'Start date must be before end date',
  );
export class SearchService {
  constructor(
    private events: EventRepository,
    private clock: Clock,
  ) {}
  async search(raw: unknown) {
    const f = searchSchema.parse(raw);
    const where: Prisma.EventWhereInput = {
      date: { gt: this.clock.now(), gte: f.dateFrom, lte: f.dateTo },
      name: f.name ? { contains: f.name, mode: 'insensitive' } : undefined,
      venue: f.venue ? { contains: f.venue, mode: 'insensitive' } : undefined,
      category: f.category,
      pricePaise: {
        gte: f.minPrice === undefined ? undefined : Math.round(f.minPrice * 100),
        lte: f.maxPrice === undefined ? undefined : Math.round(f.maxPrice * 100),
      },
      OR: f.q
        ? [
            { name: { contains: f.q, mode: 'insensitive' } },
            { venue: { contains: f.q, mode: 'insensitive' } },
          ]
        : undefined,
    };
    const result = await this.events.search(
      where,
      [{ [f.sort === 'price' ? 'pricePaise' : f.sort]: f.order }, { id: 'asc' }],
      (f.page - 1) * f.limit,
      f.limit,
    );
    return { ...result, items: result.items.map(publicEvent), page: f.page, limit: f.limit };
  }
}
