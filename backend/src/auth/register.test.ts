import request from 'supertest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Database } from 'better-sqlite3';
import { createApp } from '../app';
import { createDatabase } from '../database';

describe('POST /api/auth/register', () => {
  let database: Database;
  let directory: string;
  beforeEach(() => {
    directory = fs.mkdtempSync(path.join(os.tmpdir(), 'event-booking-test-'));
    database = createDatabase(path.join(directory, 'test.db'));
  });
  afterEach(() => {
    database.close();
    fs.rmSync(directory, { recursive: true, force: true });
  });

  it('creates a normal user and never exposes the password', async () => {
    const response = await request(createApp(database))
      .post('/api/auth/register')
      .send({ email: 'new.user@example.com', password: 'StrongPass123!' });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      id: expect.any(Number),
      email: 'new.user@example.com',
      role: 'user'
    });
  });
});
