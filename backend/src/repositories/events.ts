import {Event,Prisma} from '@prisma/client';
import {db} from './database';
export interface EventRepository {create(data:Prisma.EventCreateInput):Promise<Event>;}
export class PrismaEvents implements EventRepository {
  create(data:Prisma.EventCreateInput){return db.event.create({data});}
}
