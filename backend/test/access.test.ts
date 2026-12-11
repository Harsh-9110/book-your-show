import { api, actor, auth } from './helpers';
import { db } from '../src/repositories/database';
afterAll(() => db.$disconnect());
it.each(['/api/events', '/api/events/search', '/api/events/smart-search', '/api/bookings/me'])(
  'protects %s',
  async (path) => {
    const r = await api.get(path);
    expect(r.status).toBe(401);
    expect(r.body.error.code).toBe('UNAUTHORIZED');
  },
);
it.each(['broken', 'Bearer bad-token'])('rejects invalid authorization %s', async (header) => {
  expect((await api.get('/api/events').set('Authorization', header)).status).toBe(401);
});
it('forbids a student from creating an event', async () => {
  const { token } = await actor();
  expect((await api.post('/api/events').set(auth(token)).send({})).status).toBe(403);
});
