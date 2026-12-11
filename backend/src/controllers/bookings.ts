import {Request,Response} from 'express';
import {BookingService} from '../services/bookings';
export class BookingController {
  constructor(private service:BookingService){}
  book=async(req:Request,res:Response)=>{res.status(201).json(await this.service.book(String(req.params.id),res.locals.user.id,req.body));};
}
