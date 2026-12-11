import {Event,Prisma} from '@prisma/client';
import {db} from './database';
export interface EventRepository {remove(id:string):Promise<void>;get(id:string):Promise<Event|null>;update(id:string,data:Prisma.EventUpdateInput):Promise<Event>;byCode(code:string):Promise<Event|null>;create(data:Prisma.EventCreateInput):Promise<Event>;}
export class PrismaEvents implements EventRepository {
  async remove(id:string){await db.event.delete({where:{id}});}
  get(id:string){return db.event.findUnique({where:{id}});}
  update(id:string,data:Prisma.EventUpdateInput){return db.event.update({where:{id},data});}
  byCode(code:string){return db.event.findUnique({where:{code}});}
  create(data:Prisma.EventCreateInput){return db.event.create({data});}
}
