import 'dotenv/config';
import { Database } from 'better-sqlite3';
import { createDatabase } from '../database';

const sampleEvents = [
  { eventCode:'LIVE-001', name:'City Lights Live', venue:'Riverside Arena', category:'concert', dateTime:'2099-07-18T19:30:00.000Z', ticketPrice:45, seatsAvailable:500 },
  { eventCode:'TECH-001', name:'Future Tech Summit', venue:'Grand Convention Centre', category:'conference', dateTime:'2099-08-12T09:00:00.000Z', ticketPrice:120, seatsAvailable:300 },
  { eventCode:'SPORT-001', name:'Championship Finals', venue:'National Stadium', category:'sports', dateTime:'2099-09-05T16:00:00.000Z', ticketPrice:75, seatsAvailable:1200 }
];

export const seedEvents = (database: Database) => {
  const insert = database.prepare(`INSERT INTO events(event_code,name,venue,category,date_time,ticket_price,seats_available)
    VALUES(@eventCode,@name,@venue,@category,@dateTime,@ticketPrice,@seatsAvailable) ON CONFLICT(event_code) DO NOTHING`);
  const insertAll = database.transaction(() => sampleEvents.forEach(event => insert.run(event)));
  insertAll();
};

if (require.main === module) {
  const db = createDatabase(process.env.DATABASE_PATH ?? './data/events.db');
  try { seedEvents(db); } finally { db.close(); }
}
