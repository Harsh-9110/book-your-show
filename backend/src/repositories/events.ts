import {Event,Prisma} from '@prisma/client';
import {db} from './database';
export interface EventRepository {byCode(code:string):Promise<Event|null>;create(data:Prisma.EventCreateInput):Promise<Event>;}
export class PrismaEvents implements EventRepository {
  byCode(code:string){return db.event.findUnique({where:{code}});}
  create(data:Prisma.EventCreateInput){return db.event.create({data});}
}
