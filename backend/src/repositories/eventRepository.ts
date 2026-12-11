import { Database } from 'better-sqlite3';
export interface EventRecord { id:number; eventCode:string; name:string; venue:string; category:'concert'|'conference'|'sports'|'theatre'; dateTime:string; ticketPrice:number; seatsAvailable:number }
const columns = 'id, event_code as eventCode, name, venue, category, date_time as dateTime, ticket_price as ticketPrice, seats_available as seatsAvailable';
export class EventRepository {
  constructor(private readonly db: Database) {}
  create(event: Omit<EventRecord,'id'>) {
    const result = this.db.prepare('INSERT INTO events(event_code,name,venue,category,date_time,ticket_price,seats_available) VALUES (@eventCode,@name,@venue,@category,@dateTime,@ticketPrice,@seatsAvailable)').run(event);
    return this.findById(Number(result.lastInsertRowid))!;
  }
  findById(id:number) { return this.db.prepare(`SELECT ${columns} FROM events WHERE id=?`).get(id) as EventRecord|undefined; }
  listUpcoming(now:string) { return this.db.prepare(`SELECT ${columns} FROM events WHERE date_time > ? ORDER BY date_time`).all(now) as EventRecord[]; }
  search(filters:Record<string, string|number|undefined>, now:string) {
    const clauses = ['date_time > ?']; const values: Array<string|number> = [now];
    for (const key of ['name','venue','category'] as const) if (filters[key]) { clauses.push(`LOWER(${key}) LIKE ?`); values.push(`%${String(filters[key]).toLowerCase()}%`); }
    if (filters.from) { clauses.push('date_time >= ?'); values.push(String(filters.from)); }
    if (filters.to) { clauses.push('date_time <= ?'); values.push(String(filters.to)); }
    if (filters.minPrice !== undefined) { clauses.push('ticket_price >= ?'); values.push(Number(filters.minPrice)); }
    if (filters.maxPrice !== undefined) { clauses.push('ticket_price <= ?'); values.push(Number(filters.maxPrice)); }
    return this.db.prepare(`SELECT ${columns} FROM events WHERE ${clauses.join(' AND ')} ORDER BY date_time`).all(...values) as EventRecord[];
  }
  hasBookings(id:number) { return Boolean(this.db.prepare('SELECT 1 FROM bookings WHERE event_id=? LIMIT 1').get(id)); }
  update(id:number, event:Omit<EventRecord,'id'>) { this.db.prepare('UPDATE events SET event_code=@eventCode,name=@name,venue=@venue,category=@category,date_time=@dateTime,ticket_price=@ticketPrice,seats_available=@seatsAvailable WHERE id=@id').run({...event,id}); return this.findById(id); }
  delete(id:number) { return this.db.prepare('DELETE FROM events WHERE id=?').run(id).changes > 0; }
}
