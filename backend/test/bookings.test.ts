import { api, actor, auth } from './helpers';
import { db } from '../src/repositories/database';
async function fixture(seats = 5) {
  return db.event.create({
    data: {
      code: 'BOOK',
      name: 'Campus live',
      venue: 'Lawns',
      category: 'concert',
      date: new Date('2035-01-10'),
      pricePaise: 49950,
      seatsAvailable: seats,
      capacity: seats,
    },
  });
}
it('stores a booking and its price snapshot and decreases seats', async () => {
  const { token, user } = await actor();
  const event = await fixture();
  const r = await api.post(`/api/events/${event.id}/book`).set(auth(token)).send({ tickets: 2 });
  expect(r.status).toBe(201);
  expect(r.body).toMatchObject({
    userId: user.id,
    eventId: event.id,
    tickets: 2,
    unitPrice: 499.5,
    totalPrice: 999,
    status: 'CONFIRMED',
  });
  expect(r.body.createdAt).toEqual(expect.any(String));
  expect(r.body.id).toEqual(expect.any(String));
  expect((await db.event.findUniqueOrThrow({ where: { id: event.id } })).seatsAvailable).toBe(3);
  await db.event.update({ where: { id: event.id }, data: { pricePaise: 60000 } });
  const stored = await db.$queryRaw<
    Array<{ unitPricePaise: number; totalPaise: bigint }>
  >`SELECT "unitPricePaise","totalPaise" FROM "Booking" WHERE id=${r.body.id}`;
  expect(stored[0].unitPricePaise).toBe(49950);
  expect(Number(stored[0].totalPaise)).toBe(99900);
});
import request from 'supertest';
import { createApp } from '../src/app';
it.each([0, -1, 1.5, '2', null, 6])(
  'rejects ticket count %j without changing seats',
  async (tickets) => {
    const { token } = await actor();
    const event = await fixture();
    const r = await api.post(`/api/events/${event.id}/book`).set(auth(token)).send({ tickets });
    expect(r.status).toBe(tickets === 6 ? 409 : 422);
    expect((await db.event.findUniqueOrThrow({ where: { id: event.id } })).seatsAvailable).toBe(5);
    expect(await db.booking.count()).toBe(0);
  },
);
it.each(['2035-01-10T00:00:00Z', '2036-01-01T00:00:00Z'])(
  'uses the injected clock to reject a started event at %s',
  async (now) => {
    const { token } = await actor();
    const event = await fixture();
    const timed = createApp({ clock: { now: () => new Date(now) } });
    const r = await request(timed)
      .post(`/api/events/${event.id}/book`)
      .set(auth(token))
      .send({ tickets: 1 });
    expect(r.status).toBe(409);
    expect((await db.event.findUniqueOrThrow({ where: { id: event.id } })).seatsAvailable).toBe(5);
  },
);
it('returns 404 for a missing event', async () => {
  const { token } = await actor();
  expect(
    (await api.post('/api/events/missing/book').set(auth(token)).send({ tickets: 1 })).status,
  ).toBe(404);
});
it('lists only the signed-in users bookings with event details', async () => {
  const a = await actor();
  const b = await actor();
  const e = await fixture();
  await api.post(`/api/events/${e.id}/book`).set(auth(a.token)).send({ tickets: 1 });
  await api.post(`/api/events/${e.id}/book`).set(auth(b.token)).send({ tickets: 2 });
  const r = await api.get('/api/bookings/me').set(auth(a.token));
  expect(r.status).toBe(200);
  expect(r.body).toHaveLength(1);
  expect(r.body[0].userId).toBe(a.user.id);
  expect(r.body[0].event.name).toBe('Campus live');
});
it('cancels a booking and returns its seats exactly once', async () => {
  const { token } = await actor();
  const event = await fixture();
  const b = await api.post(`/api/events/${event.id}/book`).set(auth(token)).send({ tickets: 2 });
  const cancel = await api.post(`/api/bookings/${b.body.id}/cancel`).set(auth(token));
  expect(cancel.status).toBe(200);
  expect(cancel.body.status).toBe('CANCELLED');
  expect((await db.event.findUniqueOrThrow({ where: { id: event.id } })).seatsAvailable).toBe(5);
  expect((await api.post(`/api/bookings/${b.body.id}/cancel`).set(auth(token))).status).toBe(409);
  expect((await db.event.findUniqueOrThrow({ where: { id: event.id } })).seatsAvailable).toBe(5);
});
it('rejects cancellation by another user or after the event starts', async () => {
  const a = await actor();
  const b = await actor();
  const e = await fixture();
  const booking = await api
    .post(`/api/events/${e.id}/book`)
    .set(auth(a.token))
    .send({ tickets: 1 });
  expect(
    (await api.post(`/api/bookings/${booking.body.id}/cancel`).set(auth(b.token))).status,
  ).toBe(403);
  const timed = createApp({ clock: { now: () => new Date('2035-01-10') } });
  expect(
    (await request(timed).post(`/api/bookings/${booking.body.id}/cancel`).set(auth(a.token)))
      .status,
  ).toBe(409);
  expect((await api.post('/api/bookings/missing/cancel').set(auth(a.token))).status).toBe(404);
  expect((await db.event.findUniqueOrThrow({ where: { id: e.id } })).seatsAvailable).toBe(4);
});
