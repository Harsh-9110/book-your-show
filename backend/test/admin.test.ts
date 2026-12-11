import { api, actor, auth } from './helpers';
import { db } from '../src/repositories/database';
it('shows administrators all events and revenue from confirmed price snapshots', async () => {
  const a = await actor('ADMIN');
  const u = await actor();
  const e = await db.event.create({
    data: {
      code: 'STATS',
      name: 'Statistics',
      venue: 'Campus',
      category: 'concert',
      date: new Date('2035-01-01'),
      pricePaise: 30000,
      seatsAvailable: 10,
      capacity: 10,
    },
  });
  await api.post(`/api/events/${e.id}/book`).set(auth(u.token)).send({ tickets: 2 });
  await db.event.update({
    where: { id: e.id },
    data: { date: new Date('2020-01-01'), pricePaise: 90000 },
  });
  expect((await api.get('/api/events/admin/stats').set(auth(u.token))).status).toBe(403);
  const stats = await api.get('/api/events/admin/stats').set(auth(a.token));
  expect(stats.status).toBe(200);
  expect(stats.body).toEqual({ events: 1, ticketsSold: 2, revenue: 600 });
  const all = await api.get('/api/events/admin/all').set(auth(a.token));
  expect(all.body.items).toHaveLength(1);
  expect(all.body.total).toBe(1);
});
