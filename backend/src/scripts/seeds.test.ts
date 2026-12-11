import { setupTestApp } from '../testUtils';
import bcrypt from 'bcrypt';
import { seedAdmin } from './seedAdmin';
import { seedEvents } from './seedEvents';

describe('seed helpers', () => {
  let context: Awaited<ReturnType<typeof setupTestApp>>;
  beforeEach(async () => { context = await setupTestApp(); });
  afterEach(() => context.close());

  it('creates or promotes an admin and safely re-runs', async () => {
    await context.addUser('admin@example.com');
    await seedAdmin(context.database, 'admin@example.com', 'AdminPass123!');
    await seedAdmin(context.database, 'admin@example.com', 'AdminPass123!');
    const row = context.database.prepare('SELECT role,password_hash as passwordHash FROM users WHERE email=?').get('admin@example.com') as {role:string;passwordHash:string};
    expect(row.role).toBe('admin');
    expect(await bcrypt.compare('AdminPass123!', row.passwordHash)).toBe(true);
    expect(context.database.prepare('SELECT COUNT(*) as count FROM users').get()).toEqual({count:1});
  });

  it('inserts future sample events without duplicating them', () => {
    seedEvents(context.database);
    seedEvents(context.database);
    expect((context.database.prepare('SELECT COUNT(*) as count FROM events').get() as {count:number}).count).toBeGreaterThanOrEqual(3);
    expect((context.database.prepare('SELECT COUNT(*) as count FROM events').get() as {count:number}).count).toBe(3);
  });
});
