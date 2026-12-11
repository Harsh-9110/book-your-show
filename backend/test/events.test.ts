import { api, actor, auth } from './helpers';
import { db } from '../src/repositories/database';
afterAll(() => db.$disconnect());
export const eventInput = () => ({
  code: `E-${crypto.randomUUID().slice(0, 8)}`,
  name: 'Saffron Sessions',
  venue: 'Campus lawns',
  category: 'concert',
  date: '2035-01-10T18:00:00Z',
  price: 499.5,
  seatsAvailable: 20,
});
it('lets an admin create an event with integer paise storage', async () => {
  const { token } = await actor('ADMIN');
  const data = eventInput();
  const r = await api.post('/api/events').set(auth(token)).send(data);
  expect(r.status).toBe(201);
  expect(r.body).toMatchObject({
    ...data,
    date: '2035-01-10T18:00:00.000Z',
    code: data.code.toUpperCase(),
  });
  const rows = await db.$queryRaw<
    Array<{ pricePaise: number }>
  >`SELECT "pricePaise" FROM "Event" WHERE id=${r.body.id}`;
  expect(rows[0].pricePaise).toBe(49950);
});
it.each([
  { code: 'a?' },
  { code: 'AB' },
  { code: 'X'.repeat(21) },
  { category: 'other' },
  { price: -1 },
  { price: 1.001 },
  { seatsAvailable: 1.5 },
  { seatsAvailable: -1 },
  { date: 'tomorrow' },
  { name: ' ' },
  { venue: '' },
])('rejects invalid event input %j', async (invalid) => {
  const { token } = await actor('ADMIN');
  const r = await api
    .post('/api/events')
    .set(auth(token))
    .send({ ...eventInput(), ...invalid });
  expect(r.status).toBe(422);
});
it('normalizes codes and returns 409 on duplicate creation', async () => {
  const { token } = await actor('ADMIN');
  const data = eventInput();
  const first = await api
    .post('/api/events')
    .set(auth(token))
    .send({ ...data, code: ` ${data.code.toLowerCase()} ` });
  expect(first.status).toBe(201);
  expect(first.body.code).toBe(data.code.toUpperCase());
  const second = await api.post('/api/events').set(auth(token)).send(data);
  expect(second.status).toBe(409);
});
it('updates details while preserving its own unique code', async () => {
  const { token } = await actor('ADMIN');
  const data = eventInput();
  const first = await api.post('/api/events').set(auth(token)).send(data);
  const r = await api
    .put(`/api/events/${first.body.id}`)
    .set(auth(token))
    .send({ ...data, name: 'New title' });
  expect(r.status).toBe(200);
  expect(r.body.name).toBe('New title');
});
it('rejects updates that collide with another code and missing event IDs', async () => {
  const { token } = await actor('ADMIN');
  const a = eventInput();
  const b = eventInput();
  const first = await api.post('/api/events').set(auth(token)).send(a);
  await api.post('/api/events').set(auth(token)).send(b);
  expect(
    (
      await api
        .put(`/api/events/${first.body.id}`)
        .set(auth(token))
        .send({ ...a, code: b.code })
    ).status,
  ).toBe(409);
  expect((await api.put('/api/events/unknown').set(auth(token)).send(a)).status).toBe(404);
});
it('deletes an event and reports missing events', async () => {
  const { token } = await actor('ADMIN');
  const r = await api.post('/api/events').set(auth(token)).send(eventInput());
  expect((await api.delete(`/api/events/${r.body.id}`).set(auth(token))).status).toBe(204);
  expect(await db.event.findUnique({ where: { id: r.body.id } })).toBeNull();
  expect((await api.delete(`/api/events/${r.body.id}`).set(auth(token))).status).toBe(404);
});
it('lets admins add positive whole seats and preserves capacity', async () => {
  const a = await actor('ADMIN');
  const u = await actor();
  const e = (await api.post('/api/events').set(auth(a.token)).send(eventInput())).body;
  expect(
    (await api.post(`/api/events/${e.id}/add-seats`).set(auth(u.token)).send({ seats: 2 })).status,
  ).toBe(403);
  const r = await api.post(`/api/events/${e.id}/add-seats`).set(auth(a.token)).send({ seats: 5 });
  expect(r.status).toBe(200);
  expect(r.body.seatsAvailable).toBe(25);
  expect(r.body.capacity).toBe(25);
  for (const seats of [0, -1, 0.5, '2'])
    expect(
      (await api.post(`/api/events/${e.id}/add-seats`).set(auth(a.token)).send({ seats })).status,
    ).toBe(422);
  expect(
    (await api.post('/api/events/missing/add-seats').set(auth(a.token)).send({ seats: 2 })).status,
  ).toBe(404);
});
it('preserves inventory on detail edits and prevents deleting booking history', async () => {
  const a = await actor('ADMIN');
  const u = await actor();
  const data = eventInput();
  const e = (await api.post('/api/events').set(auth(a.token)).send(data)).body;
  await api.post(`/api/events/${e.id}/book`).set(auth(u.token)).send({ tickets: 2 });
  const edit = await api
    .put(`/api/events/${e.id}`)
    .set(auth(a.token))
    .send({ ...data, name: 'Renamed', seatsAvailable: 20 });
  expect(edit.status).toBe(200);
  expect(edit.body.seatsAvailable).toBe(18);
  expect(edit.body.capacity).toBe(20);
  const deleted = await api.delete(`/api/events/${e.id}`).set(auth(a.token));
  expect(deleted.status).toBe(409);
  expect(deleted.body.error.code).toBe('HAS_BOOKINGS');
});
