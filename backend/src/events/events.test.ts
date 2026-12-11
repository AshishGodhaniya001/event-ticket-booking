import request from 'supertest';
import jwt from 'jsonwebtoken';
import { setupTestApp } from '../testUtils';

describe('events API', () => {
  let context: Awaited<ReturnType<typeof setupTestApp>>;
  let userToken: string;
  let adminToken: string;
  beforeEach(async () => {
    context = await setupTestApp();
    const userId = await context.addUser('user@example.com');
    const adminId = await context.addUser('admin@example.com', 'admin');
    userToken = jwt.sign({id:userId, email:'user@example.com', role:'user'}, 'test-secret-key');
    adminToken = jwt.sign({id:adminId, email:'admin@example.com', role:'admin'}, 'test-secret-key');
  });
  afterEach(() => context.close());
  const event = {eventCode:'EVT-001',name:'Summer Fest',venue:'Central Hall',category:'concert',dateTime:'2099-06-15T19:00:00.000Z',ticketPrice:25,seatsAvailable:10};

  it('requires a valid token and denies users admin operations', async () => {
    expect((await request(context.app).get('/api/events')).status).toBe(401);
    expect((await request(context.app).post('/api/events').set('Authorization',`Bearer ${userToken}`).send(event)).status).toBe(403);
    expect((await request(context.app).post('/api/events').set('Authorization','Bearer invalid').send(event)).status).toBe(401);
  });
  it('creates, lists upcoming events, filters combinable search fields, updates and deletes as admin', async () => {
    const created = await request(context.app).post('/api/events').set('Authorization',`Bearer ${adminToken}`).send(event);
    expect(created.status).toBe(201);
    expect(created.body.eventCode).toBe('EVT-001');
    expect((await request(context.app).get('/api/events').set('Authorization',`Bearer ${userToken}`)).body).toHaveLength(1);
    expect((await request(context.app).get('/api/events/search?name=summer&venue=central&category=concert&minPrice=20&maxPrice=30&from=2099-01-01&to=2099-12-31').set('Authorization',`Bearer ${userToken}`)).body).toHaveLength(1);
    const update = await request(context.app).put(`/api/events/${created.body.id}`).set('Authorization',`Bearer ${adminToken}`).send({...event,name:'Summer Festival'});
    expect(update.status).toBe(200);
    expect(update.body.name).toBe('Summer Festival');
    expect((await request(context.app).delete(`/api/events/${created.body.id}`).set('Authorization',`Bearer ${adminToken}`)).status).toBe(204);
  });
  it('rejects deleting an event that has bookings with a clear conflict', async () => {
    const created = await request(context.app).post('/api/events').set('Authorization',`Bearer ${adminToken}`).send(event);
    const booked = await request(context.app).post(`/api/events/${created.body.id}/book`).set('Authorization',`Bearer ${userToken}`).send({tickets:2});
    expect(booked.status).toBe(201);
    const deleted = await request(context.app).delete(`/api/events/${created.body.id}`).set('Authorization',`Bearer ${adminToken}`);
    expect(deleted.status).toBe(409);
    expect(deleted.body).toEqual({error:'Event has bookings and cannot be deleted'});
    expect((await request(context.app).get('/api/events').set('Authorization',`Bearer ${userToken}`)).body).toHaveLength(1);
  });
  it('rejects duplicate event codes on create and update but permits retaining its own code', async () => {
    const first = await request(context.app).post('/api/events').set('Authorization',`Bearer ${adminToken}`).send(event);
    const duplicate = await request(context.app).post('/api/events').set('Authorization',`Bearer ${adminToken}`).send({...event,name:'Another'});
    expect(duplicate.status).toBe(409);
    expect(duplicate.body).toEqual({error:'Event code already exists'});
    const ownCode = await request(context.app).put(`/api/events/${first.body.id}`).set('Authorization',`Bearer ${adminToken}`).send({...event,name:'Updated'});
    expect(ownCode.status).toBe(200);
    const second = await request(context.app).post('/api/events').set('Authorization',`Bearer ${adminToken}`).send({...event,eventCode:'EVT-002'});
    const conflict = await request(context.app).put(`/api/events/${second.body.id}`).set('Authorization',`Bearer ${adminToken}`).send(event);
    expect(conflict.status).toBe(409);
    expect(conflict.body).toEqual({error:'Event code already exists'});
  });
});
