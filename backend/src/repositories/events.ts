import {Event,Prisma} from '@prisma/client';
import {db} from './database';
export interface EventRepository {hasBookings(id:string):Promise<boolean>;search(where:Prisma.EventWhereInput,orderBy:Prisma.EventOrderByWithRelationInput[],skip:number,take:number):Promise<{items:Event[];total:number}>;remove(id:string):Promise<void>;get(id:string):Promise<Event|null>;update(id:string,data:Prisma.EventUpdateInput):Promise<Event>;byCode(code:string):Promise<Event|null>;create(data:Prisma.EventCreateInput):Promise<Event>;}
export class PrismaEvents implements EventRepository {
  async hasBookings(id:string){return (await db.booking.count({where:{eventId:id}}))>0;}
  async search(where:Prisma.EventWhereInput,orderBy:Prisma.EventOrderByWithRelationInput[],skip:number,take:number){
    const [items,total]=await db.$transaction([db.event.findMany({where,orderBy,skip,take}),db.event.count({where})]);return {items,total};
  }
  async remove(id:string){await db.event.delete({where:{id}});}
  get(id:string){return db.event.findUnique({where:{id}});}
  update(id:string,data:Prisma.EventUpdateInput){return db.event.update({where:{id},data});}
  byCode(code:string){return db.event.findUnique({where:{code}});}
  create(data:Prisma.EventCreateInput){return db.event.create({data});}
}
