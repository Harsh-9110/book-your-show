import request from 'supertest';
import { createApp } from '../src/app';
import { db } from '../src/repositories/database';
import jwt from 'jsonwebtoken';
export const app = createApp();
export async function actor(role = 'USER') {
  const user = await db.user.create({
    data: {
      name: 'Tester',
      email: `${crypto.randomUUID()}@example.com`,
      passwordHash: 'unused',
      role,
    },
  });
  return {
    user,
    token: jwt.sign({ sub: user.id, role }, process.env.JWT_SECRET!, { expiresIn: '1h' }),
  };
}
export const auth = (token: string) => ({ Authorization: `Bearer ${token}` });
export const api = request(app);
