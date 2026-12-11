import { api, actor, auth } from './helpers';
import { db } from '../src/repositories/database';
beforeEach(async () => {
  await db.event.createMany({
    data: [
      {
        code: 'MUSIC',
        name: 'Saffron Sessions',
        venue: 'Campus lawns',
        category: 'concert',
        date: new Date('2035-01-10'),
        pricePaise: 49900,
        seatsAvailable: 20,
        capacity: 20,
      },
      {
        code: 'TECH',
        name: 'Future of AI',
        venue: 'Main auditorium',
        category: 'conference',
        date: new Date('2035-02-12'),
        pricePaise: 20000,
        seatsAvailable: 10,
        capacity: 10,
      },
      {
        code: 'OLD',
        name: 'Old show',
        venue: 'Campus lawns',
        category: 'concert',
        date: new Date('2020-01-01'),
        pricePaise: 10000,
        seatsAvailable: 5,
        capacity: 5,
      },
    ],
  });
});
it('lists only upcoming events with stable pagination and sorting', async () => {
  const { token } = await actor();
  const r = await api.get('/api/events?page=1&limit=1&sort=price&order=asc').set(auth(token));
  expect(r.status).toBe(200);
  expect(r.body.total).toBe(2);
  expect(r.body.items).toHaveLength(1);
  expect(r.body.items[0].code).toBe('TECH');
  const second = await api.get('/api/events?page=2&limit=1&sort=price&order=asc').set(auth(token));
  expect(second.body.items[0].code).toBe('MUSIC');
});
it.each([
  ['name=saffron', 'MUSIC'],
  ['venue=auditorium', 'TECH'],
  ['category=conference', 'TECH'],
  ['dateFrom=2035-02-01T00:00:00Z&dateTo=2035-03-01T00:00:00Z', 'TECH'],
  ['minPrice=300&maxPrice=500', 'MUSIC'],
  ['q=campus', 'MUSIC'],
])('searches using %s', async (query, code) => {
  const { token } = await actor();
  const r = await api.get(`/api/events/search?${query}`).set(auth(token));
  expect(r.status).toBe(200);
  expect(r.body.items.map((e: { code: string }) => e.code)).toEqual([code]);
});
it.each([
  'page=0',
  'limit=101',
  'category=unknown',
  'minPrice=-1',
  'minPrice=500&maxPrice=100',
  'dateFrom=2036-01-01T00:00:00Z&dateTo=2035-01-01T00:00:00Z',
  'sort=sql',
  'dateFrom=nonsense',
])('rejects invalid filters %s', async (query) => {
  const { token } = await actor();
  expect((await api.get(`/api/events/search?${query}`).set(auth(token))).status).toBe(422);
});
