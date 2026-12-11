import {api,actor,auth} from './helpers';
import {db} from '../src/repositories/database';
async function fixture(seats=5){return db.event.create({data:{code:'BOOK',name:'Campus live',venue:'Lawns',category:'concert',date:new Date('2035-01-10'),pricePaise:49950,seatsAvailable:seats,capacity:seats}});}
it('stores a booking and its price snapshot and decreases seats',async()=>{
  const {token,user}=await actor();const event=await fixture();
  const r=await api.post(`/api/events/${event.id}/book`).set(auth(token)).send({tickets:2});
  expect(r.status).toBe(201);expect(r.body).toMatchObject({userId:user.id,eventId:event.id,tickets:2,unitPrice:499.5,totalPrice:999,status:'CONFIRMED'});
  expect(r.body.createdAt).toEqual(expect.any(String));expect(r.body.id).toEqual(expect.any(String));
  expect((await db.event.findUniqueOrThrow({where:{id:event.id}})).seatsAvailable).toBe(3);
  await db.event.update({where:{id:event.id},data:{pricePaise:60000}});
  const stored=await db.$queryRaw<Array<{unitPricePaise:number;totalPaise:bigint}>>`SELECT "unitPricePaise","totalPaise" FROM "Booking" WHERE id=${r.body.id}`;
  expect(stored[0].unitPricePaise).toBe(49950);expect(Number(stored[0].totalPaise)).toBe(99900);
});
