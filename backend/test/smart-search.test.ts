import request from 'supertest';
import { createApp } from '../src/app';
import { actor, auth } from './helpers';
import { db } from '../src/repositories/database';
it('converts natural language to validated filters and uses the normal search path', async () => {
  const { token } = await actor();
  await db.event.create({
    data: {
      code: 'SMART',
      name: 'Evening music',
      venue: 'Campus',
      category: 'concert',
      date: new Date('2035-01-01'),
      pricePaise: 30000,
      seatsAvailable: 5,
      capacity: 5,
    },
  });
  const ai = { parse: jest.fn().mockResolvedValue({ category: 'concert', maxPrice: 500 }) };
  const app = createApp({ ...{ ai } });
  const r = await request(app)
    .get('/api/events/smart-search?q=cheap concerts under 500')
    .set(auth(token));
  expect(r.status).toBe(200);
  expect(r.body.fallback).toBe(false);
  expect(r.body.filters).toEqual({ category: 'concert', maxPrice: 500 });
  expect(r.body.items[0].code).toBe('SMART');
  expect(ai.parse).toHaveBeenCalledTimes(1);
});
it.each([
  null,
  { deleteEverything: true },
  { category: 'invalid' },
  { maxPrice: -1 },
  { minPrice: 500, maxPrice: 1 },
  {},
])('falls back for untrusted AI output %j', async (output) => {
  const { token } = await actor();
  const ai = { parse: jest.fn().mockResolvedValue(output) };
  const r = await request(createApp({ ai }))
    .get('/api/events/smart-search?q=Campus')
    .set(auth(token));
  expect(r.status).toBe(200);
  expect(r.body.fallback).toBe(true);
  expect(r.body.filters).toEqual({ q: 'Campus' });
  expect(r.body.message).toMatch(/keyword/i);
});
it('falls back when the AI service fails and never calls AI for overlong queries', async () => {
  const { token } = await actor();
  const ai = { parse: jest.fn().mockRejectedValue(new Error('offline')) };
  const app = createApp({ ai });
  expect(
    (await request(app).get('/api/events/smart-search?q=music').set(auth(token))).body.fallback,
  ).toBe(true);
  expect(
    (
      await request(app)
        .get(`/api/events/smart-search?q=${'a'.repeat(201)}`)
        .set(auth(token))
    ).status,
  ).toBe(422);
  expect(ai.parse).toHaveBeenCalledTimes(1);
});
it('rate limits smart search', async () => {
  const { token } = await actor();
  const app = createApp({ ai: { parse: async () => ({ name: 'music' }) } });
  let status = 0;
  for (let i = 0; i < 11; i++)
    status = (await request(app).get('/api/events/smart-search?q=music').set(auth(token))).status;
  expect(status).toBe(429);
});
