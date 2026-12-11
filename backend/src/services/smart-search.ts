import {z} from 'zod';
import {Clock} from '../clock';
import {SearchService,filterSchema} from './search';
export interface AiClient {parse(query:string,now:Date):Promise<unknown>;}
export class SmartSearchService {
  constructor(private ai:AiClient,private search:SearchService,private clock:Clock){}
  async find(raw:unknown){
    const q=z.string().trim().min(1).max(200).parse(raw);
    const filters=filterSchema.parse(await this.ai.parse(q,this.clock.now()));
    return {...await this.search.search(filters),filters,fallback:false};
  }
}
