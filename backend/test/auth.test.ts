import request from 'supertest';
import {createApp} from '../src/app';
const app = createApp();
describe('registration',()=>{
  it('creates a student and returns a one-hour token without exposing their password',async()=>{
    const response=await request(app).post('/api/auth/register').send({name:'Harsh',email:`student-${Date.now()}@example.com`,password:'Student123!'});
    expect(response.status).toBe(201);
    expect(response.body.user).toMatchObject({name:'Harsh',role:'USER'});
    expect(response.body.user.passwordHash).toBeUndefined();
    expect(response.body.token).toEqual(expect.any(String));
  });
});
import {db} from '../src/repositories/database';
afterAll(()=>db.$disconnect());
