import request from 'supertest';
import { createApp } from '../app';

describe('POST /api/auth/register', () => {
  it('creates a normal user and never exposes the password', async () => {
    const response = await request(createApp())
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
