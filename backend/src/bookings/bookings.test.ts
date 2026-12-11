import request from 'supertest';
import jwt from 'jsonwebtoken';
import { setupTestApp } from '../testUtils';

describe('booking API', () => {
  let context: Awaited<ReturnType<typeof setupTestApp>>;
  let userId: number;
  let token: string;
  let adminToken: string;
  beforeEach(async () => {
    context = await setupTestApp();
    userId = await context.addUser('buyer@example.com');
    const adminId = await context.addUser('admin@example.com','admin');
    token = jwt.sign({id:userId,email:'buyer@example.com',role:'user'},'test-secret-key');
    adminToken = jwt.sign({id:adminId,email:'admin@example.com',role:'admin'},'test-secret-key');
  });
  afterEach(() => context.close());
  const auth = (t = token) => ({Authorization:`Bearer ${t}`});

  it('books valid tickets, snapshots price, lists own bookings and cancellation refunds seats', async () => {
    const event = context.addEvent();
    const booked = await request(context.app).post(`/api/events/${event.id}/book`).set(auth()).send({tickets:2});
    expect(booked.status).toBe(201);
    expect(booked.body).toMatchObject({tickets:2,totalPrice:50,status:'confirmed'});
    context.database.prepare('UPDATE events SET ticket_price=99 WHERE id=?').run(event.id);
    expect((await request(context.app).get('/api/bookings/me').set(auth())).body[0].totalPrice).toBe(50);
    const cancelled = await request(context.app).post(`/api/bookings/${booked.body.id}/cancel`).set(auth());
    expect(cancelled.status).toBe(200);
    expect(cancelled.body.status).toBe('cancelled');
    expect(context.database.prepare('SELECT seats_available FROM events WHERE id=?').get(event.id)).toEqual({seats_available:10});
    expect((await request(context.app).post(`/api/bookings/${booked.body.id}/cancel`).set(auth())).status).toBe(400);
  });
  it.each([0,-1,1.5,11])('rejects invalid ticket count %s without reducing seats', async tickets => {
    const event = context.addEvent();
    const response = await request(context.app).post(`/api/events/${event.id}/book`).set(auth()).send({tickets});
    expect(response.status).toBe(400);
    expect(context.database.prepare('SELECT seats_available FROM events WHERE id=?').get(event.id)).toEqual({seats_available:10});
  });
  it('rejects past events, non-owner cancellation and cancellation after start', async () => {
    const past = context.addEvent({dateTime:'2000-01-01T00:00:00.000Z'});
    expect((await request(context.app).post(`/api/events/${past.id}/book`).set(auth()).send({tickets:1})).status).toBe(400);
    const future = context.addEvent({eventCode:'EVT-002'});
    const booked = await request(context.app).post(`/api/events/${future.id}/book`).set(auth()).send({tickets:1});
    const otherId = await context.addUser('other@example.com');
    const otherToken = jwt.sign({id:otherId,email:'other@example.com',role:'user'},'test-secret-key');
    expect((await request(context.app).post(`/api/bookings/${booked.body.id}/cancel`).set(auth(otherToken))).status).toBe(403);
    context.database.prepare('UPDATE events SET date_time=? WHERE id=?').run('2000-01-01T00:00:00.000Z',future.id);
    expect((await request(context.app).post(`/api/bookings/${booked.body.id}/cancel`).set(auth())).status).toBe(400);
  });
  it('allows admins to add positive whole seats only', async () => {
    const event = context.addEvent();
    expect((await request(context.app).post(`/api/events/${event.id}/add-seats`).set(auth(adminToken)).send({seats:50})).status).toBe(200);
    expect((await request(context.app).post(`/api/events/${event.id}/add-seats`).set(auth(adminToken)).send({seats:1.2})).status).toBe(400);
    expect(context.database.prepare('SELECT seats_available FROM events WHERE id=?').get(event.id)).toEqual({seats_available:60});
  });
  it('does not oversell when two requests compete for the last ticket', async () => {
    const event = context.addEvent({seatsAvailable:1});
    const secondId = await context.addUser('second@example.com');
    const second = jwt.sign({id:secondId,email:'second@example.com',role:'user'},'test-secret-key');
    const results = await Promise.all([
      request(context.app).post(`/api/events/${event.id}/book`).set(auth()).send({tickets:1}),
      request(context.app).post(`/api/events/${event.id}/book`).set(auth(second)).send({tickets:1})
    ]);
    expect(results.map(result => result.status).sort()).toEqual([201,400]);
    expect(context.database.prepare('SELECT seats_available FROM events WHERE id=?').get(event.id)).toEqual({seats_available:0});
  });
});
