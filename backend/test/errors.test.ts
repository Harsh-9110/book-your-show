import express from 'express';
import request from 'supertest';
import { Prisma } from '@prisma/client';
import { errors } from '../src/errors';
import jwt from 'jsonwebtoken';
import { api, actor, auth } from './helpers';
it.each([
  ['P2002', 409, 'CONFLICT'],
  ['P2003', 409, 'HAS_BOOKINGS'],
  ['P2025', 404, 'NOT_FOUND'],
])('maps database race %s to a friendly error', async (code, status, errorCode) => {
  const app = express();
  app.get('/', () => {
    throw new Prisma.PrismaClientKnownRequestError('private DB details', {
      code,
      clientVersion: '6',
    });
  });
  app.use(errors);
  const r = await request(app).get('/');
  expect(r.status).toBe(status);
  expect(r.body.error.code).toBe(errorCode);
  expect(r.text).not.toContain('private DB details');
});
it('hides unexpected internal errors', async () => {
  const app = express();
  app.get('/', () => {
    throw new Error('secret database URL');
  });
  app.use(errors);
  const r = await request(app).get('/');
  expect(r.status).toBe(500);
  expect(r.body.error.code).toBe('INTERNAL');
  expect(r.text).not.toContain('secret');
});
it('rejects signed but invalid or expired token payloads', async () => {
  for (const token of [
    jwt.sign('string', process.env.JWT_SECRET!),
    jwt.sign({ role: 'ADMIN' }, process.env.JWT_SECRET!),
    jwt.sign({ sub: 'x' }, process.env.JWT_SECRET!, { expiresIn: -1 }),
  ])
    expect((await api.get('/api/events').set(auth(token))).status).toBe(401);
});
it('reports zero totals for an empty administrator dashboard', async () => {
  const { token } = await actor('ADMIN');
  expect((await api.get('/api/events/admin/stats').set(auth(token))).body).toEqual({
    events: 0,
    ticketsSold: 0,
    revenue: 0,
  });
});
