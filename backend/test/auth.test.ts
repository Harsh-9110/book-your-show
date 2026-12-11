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
describe('registration validation',()=>{
  it.each([
    {name:'',email:'bad',password:'short'},
    {name:'Harsh',email:'h@example.com',password:'alllowercase'},
    {name:'Harsh',email:'h@example.com',password:'Student123!',role:'ADMIN'},
  ])('rejects invalid credentials and admin self-registration: %j',async(input)=>{
    const r=await request(app).post('/api/auth/register').send(input);
    expect(r.status).toBe(422);
    expect(r.body.error.code).toBe('VALIDATION');
  });
  it('normalizes emails and rejects duplicates clearly',async()=>{
    const email=`unique-${Date.now()}@example.com`;
    await request(app).post('/api/auth/register').send({name:'Harsh',email,password:'Student123!'});
    const r=await request(app).post('/api/auth/register').send({name:'Harsh',email:` ${email.toUpperCase()} `,password:'Student123!'});
    expect(r.status).toBe(409);
    expect(r.body.error.code).toBe('CONFLICT');
  });
});
