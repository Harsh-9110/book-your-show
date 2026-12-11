import request from 'supertest';
import { createApp } from '../src/app';
import { db } from '../src/repositories/database';
afterAll(() => db.$disconnect());
it('adds security headers and only allows configured browser origins', async () => {
  process.env.CORS_ORIGINS = 'https://campus.example';
  const app = createApp();
  const allowed = await request(app)
    .options('/api/auth/login')
    .set('Origin', 'https://campus.example');
  expect(allowed.headers['access-control-allow-origin']).toBe('https://campus.example');
  expect(allowed.headers['x-content-type-options']).toBe('nosniff');
  const denied = await request(app)
    .options('/api/auth/login')
    .set('Origin', 'https://evil.example');
  expect(denied.headers['access-control-allow-origin']).toBeUndefined();
});
it('rate limits authentication attempts with the shared error shape', async () => {
  const app = createApp();
  let status = 0;
  let code = '';
  for (let i = 0; i < 31; i++) {
    const r = await request(app).post('/api/auth/login').send({});
    status = r.status;
    code = r.body.error?.code;
  }
  expect(status).toBe(429);
  expect(code).toBe('RATE_LIMIT');
});
it('returns a plain JSON error for malformed JSON', async () => {
  const r = await request(createApp())
    .post('/api/auth/login')
    .set('Content-Type', 'application/json')
    .send('{broken');
  expect(r.status).toBe(400);
  expect(r.body.error.code).toBe('BAD_REQUEST');
});
