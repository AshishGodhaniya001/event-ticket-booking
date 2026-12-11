import 'dotenv/config';
import bcrypt from 'bcrypt';
import { Database } from 'better-sqlite3';
import { createDatabase } from '../database';

export const seedAdmin = async (database: Database, email: string, password: string) => {
  if (!email || !password || password.length < 8) throw new Error('ADMIN_EMAIL and an ADMIN_PASSWORD of at least 8 characters are required');
  const passwordHash = await bcrypt.hash(password, 10);
  database.prepare(`INSERT INTO users(email,password_hash,role) VALUES(?,?,'admin')
    ON CONFLICT(email) DO UPDATE SET password_hash=excluded.password_hash, role='admin'`).run(email.toLowerCase(), passwordHash);
};

if (require.main === module) {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in the environment');
  const db = createDatabase(process.env.DATABASE_PATH ?? './data/events.db');
  seedAdmin(db, email, password).finally(() => db.close());
}
