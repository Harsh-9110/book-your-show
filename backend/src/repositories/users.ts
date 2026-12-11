import {User} from '@prisma/client';
import {db} from './database';
export interface UserRepository {
  create(data: Pick<User,'name'|'email'|'passwordHash'>):Promise<User>;
}
export class PrismaUsers implements UserRepository {
  create(data:Pick<User,'name'|'email'|'passwordHash'>){return db.user.create({data});}
}
