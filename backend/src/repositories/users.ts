import { User } from '@prisma/client';
import { db } from './database';
export interface UserRepository {
  byEmail(email: string): Promise<User | null>;
  create(data: Pick<User, 'name' | 'email' | 'passwordHash'>): Promise<User>;
}
export class PrismaUsers implements UserRepository {
  byEmail(email: string) {
    return db.user.findUnique({ where: { email } });
  }
  create(data: Pick<User, 'name' | 'email' | 'passwordHash'>) {
    return db.user.create({ data });
  }
}
