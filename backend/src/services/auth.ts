import { z } from 'zod';
import { AppError } from '../errors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UserRepository } from '../repositories/users';
const registration = z
  .object({
    name: z.string().trim().min(1).max(80),
    email: z.string().trim().toLowerCase().email().max(254),
    password: z
      .string()
      .min(8)
      .max(72)
      .refine(
        (value) => Buffer.byteLength(value, 'utf8') <= 72,
        'Password must be at most 72 UTF-8 bytes',
      )
      .regex(/[a-z]/, 'Include a lowercase letter')
      .regex(/[A-Z]/, 'Include an uppercase letter')
      .regex(/[0-9]/, 'Include a number'),
  })
  .strict();
export class AuthService {
  constructor(
    private users: UserRepository,
    private secret: string,
  ) {}
  async login(raw: unknown) {
    const input = registration.pick({ email: true, password: true }).parse(raw);
    const user = await this.users.byEmail(input.email);
    if (!user || !(await bcrypt.compare(input.password, user.passwordHash)))
      throw new AppError(401, 'UNAUTHORIZED', 'Email or password is incorrect. Please try again.');
    return {
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      token: jwt.sign({ sub: user.id, role: user.role }, this.secret, { expiresIn: '1h' }),
    };
  }
  async register(raw: unknown) {
    const input = registration.parse(raw);
    if (await this.users.byEmail(input.email))
      throw new AppError(409, 'CONFLICT', 'That email is already registered. Please sign in.');
    const user = await this.users.create({
      name: input.name,
      email: input.email,
      passwordHash: await bcrypt.hash(input.password, 10),
    });
    return {
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      token: jwt.sign({ sub: user.id, role: user.role }, this.secret, { expiresIn: '1h' }),
    };
  }
}
