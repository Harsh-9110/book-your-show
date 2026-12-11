import request from 'supertest';
import {createApp} from '../src/app';
import {actor,auth} from './helpers';
import {db} from '../src/repositories/database';
it('converts natural language to validated filters and uses the normal search path',async()=>{
  const {token}=await actor();
  await db.event.create({data:{code:'SMART',name:'Evening music',venue:'Campus',category:'concert',date:new Date('2035-01-01'),pricePaise:30000,seatsAvailable:5,capacity:5}});
  const ai={parse:jest.fn().mockResolvedValue({category:'concert',maxPrice:500})};
  const app=createApp({...{ai}});
  const r=await request(app).get('/api/events/smart-search?q=cheap concerts under 500').set(auth(token));
  expect(r.status).toBe(200);expect(r.body.fallback).toBe(false);expect(r.body.filters).toEqual({category:'concert',maxPrice:500});expect(r.body.items[0].code).toBe('SMART');
  expect(ai.parse).toHaveBeenCalledTimes(1);
});
