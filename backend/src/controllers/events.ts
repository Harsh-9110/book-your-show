import {Request,Response} from 'express';
import {EventService} from '../services/events';
export class EventController {
  constructor(private service:EventService){}
  create=async(req:Request,res:Response)=>{res.status(201).json(await this.service.create(req.body));};
}
