import {publicEvent} from './events';
import {z} from 'zod';
import {AppError} from '../errors';
import {Booking} from '@prisma/client';
import {BookingRepository} from '../repositories/bookings';
import {EventRepository} from '../repositories/events';
import {Clock} from '../clock';
export const publicBooking=({unitPricePaise,totalPaise,...booking}:Booking)=>({...booking,unitPrice:unitPricePaise/100,totalPrice:Number(totalPaise)/100});
export class BookingService {
  constructor(private bookings:BookingRepository,private events:EventRepository,private clock:Clock){}
  async list(userId:string){return (await this.bookings.list(userId)).map(b=>({...publicBooking(b),event:publicEvent(b.event)}));}
  async book(eventId:string,userId:string,raw:unknown){
    const input=z.object({tickets:z.number().int().min(1).max(1000000)}).strict().parse(raw);
    const event=await this.events.get(eventId);
    if(!event) throw new AppError(404,'NOT_FOUND','Event not found. Please return to Explore.');
    if(event.date<=this.clock.now()) throw new AppError(409,'EVENT_STARTED','This event has already started. Choose an upcoming event.');
    if(input.tickets>event.seatsAvailable) throw new AppError(409,'SOLD_OUT','There are not enough seats left. Please choose fewer tickets.');
    return publicBooking(await this.bookings.book(event,userId,input.tickets,this.clock.now()));
  }
}
