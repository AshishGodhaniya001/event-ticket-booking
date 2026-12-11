import { setupTestApp } from '../testUtils';
import { SqliteUserRepository } from '../repositories/userRepository';
import { EventRepository } from '../repositories/eventRepository';
import { BookingRepository } from '../repositories/bookingRepository';
import { AuthService } from './authService';
import { EventService } from './eventService';
import { BookingService } from './bookingService';

describe('service behavior', () => {
  let context: Awaited<ReturnType<typeof setupTestApp>>;
  beforeEach(async () => { context = await setupTestApp(); });
  afterEach(() => context.close());

  it('registers users with hashed passwords and authenticates valid credentials', async () => {
    const service = new AuthService(new SqliteUserRepository(context.database));
    const user = await service.register({email:'service@example.com',password:'StrongPass123!'});
    expect(user).toMatchObject({email:'service@example.com',role:'user'});
    const stored = context.database.prepare('SELECT password_hash as passwordHash FROM users WHERE id=?').get(user.id) as {passwordHash:string};
    expect(stored.passwordHash).not.toBe('StrongPass123!');
    expect((await service.login({email:'service@example.com',password:'StrongPass123!'})).token).toEqual(expect.any(String));
  });

  it('applies inclusive date-only search bounds', () => {
    const events = new EventService(new EventRepository(context.database));
    events.create({eventCode:'BOUNDARY',name:'Boundary Show',venue:'Main Hall',category:'theatre',dateTime:'2099-12-31T20:00:00.000Z',ticketPrice:30,seatsAvailable:5});
    expect(events.search({from:'2099-12-31',to:'2099-12-31'})).toHaveLength(1);
  });

  it('uses one transaction to book seats and restore them on cancellation', async () => {
    const userId = await context.addUser('buyer@example.com');
    const event = context.addEvent();
    const service = new BookingService(context.database,new BookingRepository(context.database));
    const booking = service.book(userId,event.id,{tickets:3});
    expect(booking.totalPrice).toBe(75);
    expect(service.list(userId)).toHaveLength(1);
    expect(context.database.prepare('SELECT seats_available FROM events WHERE id=?').get(event.id)).toEqual({seats_available:7});
    service.cancel(userId,booking.id);
    expect(context.database.prepare('SELECT seats_available FROM events WHERE id=?').get(event.id)).toEqual({seats_available:10});
  });
});
