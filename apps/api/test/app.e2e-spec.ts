import { INestApplication } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { App } from 'supertest/types';
import { createHttpApplication } from '../src/main';

describe('HTTP application (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    app = await createHttpApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET /api/v1/health reports service status', () => {
    return request(app.getHttpServer())
      .get('/api/v1/health')
      .expect(200)
      .expect((res) => {
        expect(res.body).toHaveProperty('status');
        expect(res.body).toHaveProperty('database');
      });
  });

  it('parses sign-in JSON through the production bootstrap', async () => {
    const login = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({
        email: `auth-e2e-${randomUUID()}@example.com`,
        password: 'fixture',
      })
      .expect(401);
    expect(login.body).toHaveProperty('error', 'INVALID_CREDENTIALS');
  });

  it('only grants the larger JSON limit to the private attachment route', async () => {
    const body = { imageBase64: 'a'.repeat(120_000) };
    const api = request(app.getHttpServer());

    await api.post('/api/v1/auth/login').send(body).expect(413);
    await api.post('/api/v1/internal/editorial/images').send(body).expect(403);
  });
});
