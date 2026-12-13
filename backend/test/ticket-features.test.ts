import request from 'supertest';
import { createApp } from '../src/app';
import { db } from '../src/repositories/database';
import { actor, auth } from './helpers';

async function event(seats = 3) {
  return db.event.create({
    data: {
      code: `TICKET-${crypto.randomUUID().slice(0, 8)}`,
      name: 'Ticket feature event',
      venue: 'Main hall',
      address: '12 College Road, Bengaluru, Karnataka, India',
      category: 'conference',
      date: new Date('2035-01-01'),
      pricePaise: 10000,
      seatsAvailable: seats,
      capacity: seats,
    },
  });
}

it('returns the original booking for a repeated key and rejects changed details', async () => {
  const { token } = await actor();
  const e = await event(1);
  const app = createApp();
  const path = `/api/events/${e.id}/book`;
  const key = crypto.randomUUID();
  const first = await request(app)
    .post(path)
    .set(auth(token))
    .set('Idempotency-Key', key)
    .send({ tickets: 1 });
  const repeat = await request(app)
    .post(path)
    .set(auth(token))
    .set('Idempotency-Key', key)
    .send({ tickets: 1 });
  expect([first.status, repeat.status]).toEqual([201, 200]);
  expect(repeat.body.id).toBe(first.body.id);
  expect((await db.event.findUniqueOrThrow({ where: { id: e.id } })).seatsAvailable).toBe(0);
  expect(
    (
      await request(app)
        .post(path)
        .set(auth(token))
        .set('Idempotency-Key', key)
        .send({ tickets: 2 })
    ).body.error.code,
  ).toBe('IDEMPOTENCY_CONFLICT');
});

it('handles concurrent retries with one booking and one seat decrement', async () => {
  const { token } = await actor();
  const e = await event(1);
  const app = createApp();
  const key = crypto.randomUUID();
  const responses = await Promise.all(
    Array.from({ length: 5 }, () =>
      request(app)
        .post(`/api/events/${e.id}/book`)
        .set(auth(token))
        .set('Idempotency-Key', key)
        .send({ tickets: 1 }),
    ),
  );
  expect(responses.map((r) => r.body.id)).toEqual(Array(5).fill(responses[0].body.id));
  expect(responses.filter((r) => r.status === 201)).toHaveLength(1);
  expect(await db.booking.count()).toBe(1);
  expect((await db.event.findUniqueOrThrow({ where: { id: e.id } })).seatsAvailable).toBe(0);
});

it('keeps the original booking when duplicate keys race while seats remain', async () => {
  const { token } = await actor();
  const e = await event(5);
  const app = createApp();
  const key = crypto.randomUUID();
  const responses = await Promise.all(
    Array.from({ length: 2 }, () =>
      request(app)
        .post(`/api/events/${e.id}/book`)
        .set(auth(token))
        .set('Idempotency-Key', key)
        .send({ tickets: 1 }),
    ),
  );
  expect(responses.map((r) => r.status).sort()).toEqual([200, 201]);
  expect(responses[0].body.id).toBe(responses[1].body.id);
  expect((await db.event.findUniqueOrThrow({ where: { id: e.id } })).seatsAvailable).toBe(4);
});

it('scopes request keys to the user and rejects malformed keys', async () => {
  const first = await actor();
  const second = await actor();
  const e = await event(2);
  const app = createApp();
  const path = `/api/events/${e.id}/book`;
  const key = crypto.randomUUID();
  expect(
    (
      await request(app)
        .post(path)
        .set(auth(first.token))
        .set('Idempotency-Key', 'short')
        .send({ tickets: 1 })
    ).status,
  ).toBe(422);
  expect(
    (
      await request(app)
        .post(path)
        .set(auth(first.token))
        .set('Idempotency-Key', key)
        .send({ tickets: 1 })
    ).status,
  ).toBe(201);
  expect(
    (
      await request(app)
        .post(path)
        .set(auth(second.token))
        .set('Idempotency-Key', key)
        .send({ tickets: 1 })
    ).status,
  ).toBe(201);
  expect(await db.booking.count()).toBe(2);
  expect(
    (
      await request(app)
        .post(path)
        .set(auth(first.token))
        .set('Idempotency-Key', crypto.randomUUID())
        .send({ tickets: 1 })
    ).status,
  ).toBe(409);
});

it('checks in once under a race and blocks cancelled tickets', async () => {
  const owner = await actor();
  const admin = await actor('ADMIN');
  const e = await event();
  const app = createApp();
  const booked = await request(app)
    .post(`/api/events/${e.id}/book`)
    .set(auth(owner.token))
    .send({ tickets: 2 });
  const path = '/api/bookings/check-in';
  const reference = `BOOK-YOUR-SHOW:${booked.body.id}`;
  expect((await request(app).post(path).set(auth(owner.token)).send({ reference })).status).toBe(
    403,
  );
  const results = await Promise.all(
    Array.from({ length: 4 }, () =>
      request(app).post(path).set(auth(admin.token)).send({ reference }),
    ),
  );
  expect(results.filter((r) => r.status === 200)).toHaveLength(1);
  expect(results.filter((r) => r.body.error?.code === 'ALREADY_USED')).toHaveLength(3);
  expect(
    (await request(app).post(`/api/bookings/${booked.body.id}/cancel`).set(auth(owner.token))).body
      .error.code,
  ).toBe('ALREADY_USED');
  const cancelled = await request(app)
    .post(`/api/events/${e.id}/book`)
    .set(auth(owner.token))
    .send({ tickets: 1 });
  await request(app).post(`/api/bookings/${cancelled.body.id}/cancel`).set(auth(owner.token));
  expect(
    (await request(app).post(path).set(auth(admin.token)).send({ reference: cancelled.body.id }))
      .body.error.code,
  ).toBe('ALREADY_CANCELLED');
  expect(
    (await request(app).post(path).set(auth(admin.token)).send({ reference: 'bad QR' })).status,
  ).toBe(422);
  expect(
    (await request(app).post(path).set(auth(admin.token)).send({ reference: crypto.randomUUID() }))
      .status,
  ).toBe(404);
});
