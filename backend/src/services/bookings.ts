import {Booking} from '@prisma/client';
import {BookingRepository} from '../repositories/bookings';
import {EventRepository} from '../repositories/events';
import {Clock} from '../clock';
export const publicBooking=({unitPricePaise,totalPaise,...booking}:Booking)=>({...booking,unitPrice:unitPricePaise/100,totalPrice:Number(totalPaise)/100});
export class BookingService {
  constructor(private bookings:BookingRepository,private events:EventRepository,private clock:Clock){}
  async book(eventId:string,userId:string,input:{tickets:number}){
    const event=await this.events.get(eventId);
    return publicBooking(await this.bookings.book(event!,userId,input.tickets,this.clock.now()));
  }
}
