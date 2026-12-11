import {api,actor,auth} from './helpers';
import {db} from '../src/repositories/database';
afterAll(()=>db.$disconnect());
export const eventInput=()=>({code:`E-${crypto.randomUUID().slice(0,8)}`,name:'Saffron Sessions',venue:'Campus lawns',category:'concert',date:'2035-01-10T18:00:00Z',price:499.5,seatsAvailable:20});
it('lets an admin create an event with integer paise storage',async()=>{
  const {token}=await actor('ADMIN');const data=eventInput();
  const r=await api.post('/api/events').set(auth(token)).send(data);
  expect(r.status).toBe(201);expect(r.body).toMatchObject({...data,date:'2035-01-10T18:00:00.000Z',code:data.code.toUpperCase()});
  const rows=await db.$queryRaw<Array<{pricePaise:number}>>`SELECT "pricePaise" FROM "Event" WHERE id=${r.body.id}`;
  expect(rows[0].pricePaise).toBe(49950);
});
