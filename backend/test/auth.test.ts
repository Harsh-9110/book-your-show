import request from 'supertest';
import { createApp } from '../src/app';
const app = createApp();
describe('registration', () => {
  it('creates a student and returns a one-hour token without exposing their password', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Harsh', email: `student-${Date.now()}@example.com`, password: 'Student123!' });
    expect(response.status).toBe(201);
    expect(response.body.user).toMatchObject({ name: 'Harsh', role: 'USER' });
    expect(response.body.user.passwordHash).toBeUndefined();
    expect(response.body.token).toEqual(expect.any(String));
  });
});
import { db } from '../src/repositories/database';
afterAll(() => db.$disconnect());
describe('registration validation', () => {
  it.each([
    { name: '', email: 'bad', password: 'short' },
    { name: 'Harsh', email: 'h@example.com', password: 'alllowercase' },
    { name: 'Harsh', email: 'h@example.com', password: 'Student123!', role: 'ADMIN' },
  ])('rejects invalid credentials and admin self-registration: %j', async (input) => {
    const r = await request(app).post('/api/auth/register').send(input);
    expect(r.status).toBe(422);
    expect(r.body.error.code).toBe('VALIDATION');
  });
  it('normalizes emails and rejects duplicates clearly', async () => {
    const email = `unique-${Date.now()}@example.com`;
    await request(app)
      .post('/api/auth/register')
      .send({ name: 'Harsh', email, password: 'Student123!' });
    const r = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Harsh', email: ` ${email.toUpperCase()} `, password: 'Student123!' });
    expect(r.status).toBe(409);
    expect(r.body.error.code).toBe('CONFLICT');
  });
});
import jwt from 'jsonwebtoken';
describe('login', () => {
  it('authenticates a stored hash and issues a token lasting exactly one hour', async () => {
    const email = `login-${Date.now()}@example.com`;
    await request(app)
      .post('/api/auth/register')
      .send({ name: 'Harsh', email, password: 'Student123!' });
    const r = await request(app).post('/api/auth/login').send({ email, password: 'Student123!' });
    expect(r.status).toBe(200);
    const decoded = jwt.verify(r.body.token, process.env.JWT_SECRET!) as jwt.JwtPayload;
    expect(decoded.exp! - decoded.iat!).toBe(3600);
    expect(r.body.user.passwordHash).toBeUndefined();
  });
  it.each(['missing@example.com', 'wrong-password@example.com'])(
    'does not reveal whether %s exists',
    async (email) => {
      await request(app)
        .post('/api/auth/register')
        .send({ name: 'Harsh', email: 'wrong-password@example.com', password: 'Student123!' });
      const r = await request(app).post('/api/auth/login').send({ email, password: 'Wrong123!' });
      expect(r.status).toBe(401);
      expect(r.body.error.message).toBe('Email or password is incorrect. Please try again.');
    },
  );
});
it('rejects passwords exceeding bcrypt’s 72-byte limit even when character count is short', async () => {
  const r = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Harsh', email: 'unicode@example.com', password: 'Aa1' + '😀'.repeat(20) });
  expect(r.status).toBe(422);
  expect(await db.user.count()).toBe(0);
});
