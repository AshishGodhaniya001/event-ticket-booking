import { Database } from 'better-sqlite3';
import { z } from 'zod';
import { AppError } from '../errors';
import { BookingRepository } from '../repositories/bookingRepository';
const ticketsSchema=z.object({tickets:z.number().int().min(1)});
const seatsSchema=z.object({seats:z.number().int().min(1)});
export class BookingService{
  private readonly bookTransaction;
  private readonly cancelTransaction;
  constructor(private readonly db:Database,private readonly bookings:BookingRepository){
    this.bookTransaction=db.transaction((userId:number,eventId:number,tickets:number)=>{
      const event=db.prepare('SELECT ticket_price as ticketPrice,date_time as dateTime,seats_available as seatsAvailable FROM events WHERE id=?').get(eventId) as {ticketPrice:number;dateTime:string;seatsAvailable:number}|undefined;
      if(!event) throw new AppError(404,'Event not found');
      if(Date.parse(event.dateTime)<=Date.now()) throw new AppError(400,'Past events cannot be booked');
      const changed=db.prepare('UPDATE events SET seats_available=seats_available-? WHERE id=? AND seats_available>=?').run(tickets,eventId,tickets).changes;
      if(!changed) throw new AppError(400,'Tickets must be available and between 1 and seatsAvailable');
      return bookings.create(userId,eventId,tickets,event.ticketPrice*tickets);
    });
    this.cancelTransaction=db.transaction((userId:number,bookingId:number)=>{
      const booking=bookings.findById(bookingId);
      if(!booking) throw new AppError(404,'Booking not found');
      if(booking.userId!==userId) throw new AppError(403,'Only the booking owner can cancel');
      if(booking.status==='cancelled') throw new AppError(400,'Booking is already cancelled');
      if(Date.parse(booking.dateTime!)<=Date.now()) throw new AppError(400,'Bookings cannot be cancelled after the event starts');
      bookings.cancel(bookingId); db.prepare('UPDATE events SET seats_available=seats_available+? WHERE id=?').run(booking.tickets,booking.eventId);
      return bookings.findById(bookingId)!;
    });
  }
  book(userId:number,eventId:number,input:unknown){const parsed=ticketsSchema.safeParse(input);if(!parsed.success)throw new AppError(400,'Tickets must be a whole number of at least 1');return this.bookTransaction.immediate(userId,eventId,parsed.data.tickets);}
  list(userId:number){return this.bookings.listByUser(userId);}
  cancel(userId:number,id:number){return this.cancelTransaction.immediate(userId,id);}
  addSeats(eventId:number,input:unknown){const parsed=seatsSchema.safeParse(input);if(!parsed.success)throw new AppError(400,'Seats must be a whole number of at least 1');const result=this.db.prepare('UPDATE events SET seats_available=seats_available+? WHERE id=?').run(parsed.data.seats,eventId);if(!result.changes)throw new AppError(404,'Event not found');return this.db.prepare('SELECT id,event_code as eventCode,name,venue,category,date_time as dateTime,ticket_price as ticketPrice,seats_available as seatsAvailable FROM events WHERE id=?').get(eventId);}
}
