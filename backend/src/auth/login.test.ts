import request from 'supertest';
import { setupTestApp } from '../testUtils';

describe('authentication', () => {
  let context: Awaited<ReturnType<typeof setupTestApp>>;
  beforeEach(async () => { context = await setupTestApp(); await context.addUser('person@example.com'); });
  afterEach(() => context.close());

  it('logs in with a valid password and returns a signed token', async () => {
    const response = await request(context.app).post('/api/auth/login').send({email:'person@example.com', password:'StrongPass123!'});
    expect(response.status).toBe(200);
    expect(response.body.token).toEqual(expect.any(String));
    expect(response.body.user).toEqual({id:1,email:'person@example.com',role:'user'});
  });
  it('rejects an incorrect password', async () => {
    const response = await request(context.app).post('/api/auth/login').send({email:'person@example.com', password:'wrong-password'});
    expect(response.status).toBe(401);
    expect(response.body).toEqual({error:'Invalid email or password'});
  });
});
