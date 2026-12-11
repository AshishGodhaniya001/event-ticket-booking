import { Database } from 'better-sqlite3';
export interface Booking {id:number;userId:number;eventId:number;tickets:number;totalPrice:number;bookedAt:string;status:'confirmed'|'cancelled';eventName?:string;venue?:string;dateTime?:string}
const fields='b.id,b.user_id as userId,b.event_id as eventId,b.tickets,b.total_price as totalPrice,b.booked_at as bookedAt,b.status,e.name as eventName,e.venue,e.date_time as dateTime';
export class BookingRepository {
  constructor(private readonly db:Database){}
  create(userId:number,eventId:number,tickets:number,totalPrice:number):Booking{
    const bookedAt=new Date().toISOString(); const result=this.db.prepare("INSERT INTO bookings(user_id,event_id,tickets,total_price,booked_at,status) VALUES(?,?,?,?,?,'confirmed')").run(userId,eventId,tickets,totalPrice,bookedAt);
    return this.findById(Number(result.lastInsertRowid))!;
  }
  findById(id:number){return this.db.prepare(`SELECT ${fields} FROM bookings b JOIN events e ON e.id=b.event_id WHERE b.id=?`).get(id) as Booking|undefined;}
  listByUser(userId:number){return this.db.prepare(`SELECT ${fields} FROM bookings b JOIN events e ON e.id=b.event_id WHERE b.user_id=? ORDER BY b.booked_at DESC`).all(userId) as Booking[];}
  cancel(id:number){this.db.prepare("UPDATE bookings SET status='cancelled' WHERE id=?").run(id);}
}
