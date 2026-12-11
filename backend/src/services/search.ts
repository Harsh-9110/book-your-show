import {z} from 'zod';
import {EventRepository} from '../repositories/events';
import {Clock} from '../clock';
import {publicEvent} from './events';
export const searchSchema=z.object({page:z.coerce.number().int().min(1).default(1),limit:z.coerce.number().int().min(1).max(100).default(12),sort:z.enum(['date','price','name']).default('date'),order:z.enum(['asc','desc']).default('asc')}).strict();
export class SearchService {
  constructor(private events:EventRepository,private clock:Clock){}
  async search(raw:unknown){
    const f=searchSchema.parse(raw);
    const where={date:{gt:this.clock.now()}};
    const result=await this.events.search(where,[{[f.sort==='price'?'pricePaise':f.sort]:f.order},{id:'asc'}],(f.page-1)*f.limit,f.limit);
    return {...result,items:result.items.map(publicEvent),page:f.page,limit:f.limit};
  }
}
