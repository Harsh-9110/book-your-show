import {Event} from '@prisma/client';
import {EventRepository} from '../repositories/events';
export interface EventInput {code:string;name:string;venue:string;category:string;date:string;price:number;seatsAvailable:number;}
export const publicEvent=({pricePaise,...event}:Event)=>({...event,price:pricePaise/100});
export class EventService {
  constructor(private events:EventRepository){}
  async create(input:EventInput){
    const {price,date,...rest}=input;
    return publicEvent(await this.events.create({...rest,code:input.code.trim().toUpperCase(),date:new Date(date),pricePaise:Math.round(price*100),capacity:input.seatsAvailable}));
  }
}
