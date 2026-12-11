import { api, actor, auth } from './helpers';
import { db } from '../src/repositories/database';
it('allows exactly five of twenty simultaneous one-seat bookings', async () => {
  const { token } = await actor();
  const event = await db.event.create({
    data: {
      code: 'LAST-FIVE',
      name: 'Last seats',
      venue: 'Campus',
      category: 'concert',
      date: new Date('2035-01-01'),
      pricePaise: 10000,
      seatsAvailable: 5,
      capacity: 5,
    },
  });
  const results = await Promise.all(
    Array.from({ length: 20 }, () =>
      api.post(`/api/events/${event.id}/book`).set(auth(token)).send({ tickets: 1 }),
    ),
  );
  expect(results.filter((r) => r.status === 201)).toHaveLength(5);
  expect(results.filter((r) => r.status === 409)).toHaveLength(15);
  expect((await db.event.findUniqueOrThrow({ where: { id: event.id } })).seatsAvailable).toBe(0);
  expect(await db.booking.count({ where: { eventId: event.id, status: 'CONFIRMED' } })).toBe(5);
});
it('returns seats only once when cancellation requests race', async () => {
  const { token } = await actor();
  const event = await db.event.create({
    data: {
      code: 'CANCEL-RACE',
      name: 'Cancellation',
      venue: 'Campus',
      category: 'concert',
      date: new Date('2035-01-01'),
      pricePaise: 10000,
      seatsAvailable: 5,
      capacity: 5,
    },
  });
  const booking = await api
    .post(`/api/events/${event.id}/book`)
    .set(auth(token))
    .send({ tickets: 2 });
  const results = await Promise.all(
    Array.from({ length: 10 }, () =>
      api.post(`/api/bookings/${booking.body.id}/cancel`).set(auth(token)),
    ),
  );
  expect(results.filter((r) => r.status === 200)).toHaveLength(1);
  expect(results.filter((r) => r.status === 409)).toHaveLength(9);
  expect((await db.event.findUniqueOrThrow({ where: { id: event.id } })).seatsAvailable).toBe(5);
});
