import { Database } from 'better-sqlite3';
import { createDatabase } from '../database';

export const runSeed = (seed: (database: Database) => void | Promise<void>) => {
  const database = createDatabase(process.env.DATABASE_PATH ?? './data/events.db');
  return Promise.resolve(seed(database)).finally(() => database.close());
};
