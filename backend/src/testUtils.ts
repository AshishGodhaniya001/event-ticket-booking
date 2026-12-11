import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import Database from 'better-sqlite3';
import bcrypt from 'bcrypt';
import { createDatabase } from './database';
import { createApp } from './app';

process.env.JWT_SECRET = 'test-secret-key';

export const setupTestApp = async () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'event-booking-test-'));
  const database = createDatabase(path.join(directory, 'test.db'));
  const app = createApp(database);
  const addUser = async (email: string, role: 'user' | 'admin' = 'user') => {
    const hash = await bcrypt.hash('StrongPass123!', 4);
    return database.prepare('INSERT INTO users(email, password_hash, role) VALUES (?, ?, ?)').run(email, hash, role).lastInsertRowid as number;
  };
  const addEvent = (overrides: Partial<{eventCode:string;name:string;venue:string;category:string;dateTime:string;ticketPrice:number;seatsAvailable:number}> = {}) => {
    const event = { eventCode:'EVT-001', name:'Summer Fest', venue:'Central Hall', category:'concert', dateTime:'2099-06-15T19:00:00.000Z', ticketPrice:25, seatsAvailable:10, ...overrides };
    const result = database.prepare('INSERT INTO events(event_code,name,venue,category,date_time,ticket_price,seats_available) VALUES (@eventCode,@name,@venue,@category,@dateTime,@ticketPrice,@seatsAvailable)').run(event);
    return { id: Number(result.lastInsertRowid), ...event };
  };
  const close = () => { database.close(); fs.rmSync(directory, { recursive: true, force: true }); };
  return { app, database, addUser, addEvent, close };
};
