import {Booking,Event} from '@prisma/client';
import {db} from './database';
export interface BookingRepository {book(event:Event,userId:string,tickets:number,now:Date):Promise<Booking>;}
export class PrismaBookings implements BookingRepository {
  async book(event:Event,userId:string,tickets:number,now:Date){
    return db.$transaction(async tx=>{
      await tx.event.update({where:{id:event.id},data:{seatsAvailable:{decrement:tickets}}});
      return tx.booking.create({data:{eventId:event.id,userId,tickets,unitPricePaise:event.pricePaise,totalPaise:BigInt(event.pricePaise)*BigInt(tickets),createdAt:now}});
    });
  }
}
