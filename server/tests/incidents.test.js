require('dotenv').config();
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const Incident = require('../src/models/Incident');

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI_TEST);
});

afterEach(async () => {
  await Incident.deleteMany({});
});

afterAll(async () => {
  await mongoose.connection.close();
});

describe('Incident API', () => {
  test('creates an incident with default open status', async () => {
    const res = await request(app)
      .post('/api/incidents')
      .send({
        title: 'Server outage',
        service: 'API',
        severity: 'high',
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.status).toBe('open');
  });

  test('rejects an empty request body', async () => {
    const res = await request(app)
      .post('/api/incidents')
      .send({});

    expect(res.statusCode).toBe(400);
  });

  test('does not allow status during incident creation', async () => {
    const res = await request(app)
      .post('/api/incidents')
      .send({
        title: 'Database issue',
        service: 'Database',
        severity: 'medium',
        status: 'resolved',
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.status).toBe('open');
  });

  test('filters incidents by status', async () => {
    await Incident.create({
      title: 'Open issue',
      service: 'API',
      severity: 'low',
    });

    await Incident.create({
      title: 'Resolved issue',
      service: 'API',
      severity: 'low',
      status: 'resolved',
    });

    const res = await request(app)
      .get('/api/incidents?status=open');

    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].status).toBe('open');
  });

  test('returns 404 for an unknown incident ID', async () => {
    const res = await request(app)
      .get('/api/incidents/507f1f77bcf86cd799439011');

    expect(res.statusCode).toBe(404);
  });

  test('does not allow skipping the investigating status', async () => {
    const incident = await Incident.create({
      title: 'Payment failure',
      service: 'Payments',
      severity: 'high',
    });

    const res = await request(app)
      .patch(`/api/incidents/${incident._id}/status`)
      .send({ status: 'resolved' });

    expect(res.statusCode).toBe(400);
  });

  test('allows valid status transition and sets resolvedAt', async () => {
    const incident = await Incident.create({
      title: 'Login issue',
      service: 'Authentication',
      severity: 'medium',
    });

    await request(app)
      .patch(`/api/incidents/${incident._id}/status`)
      .send({ status: 'investigating' })
      .expect(200);

    const res = await request(app)
      .patch(`/api/incidents/${incident._id}/status`)
      .send({ status: 'resolved' });

    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('resolved');
    expect(res.body.resolvedAt).toBeTruthy();
  });

  test('deletes an incident and returns 404 afterwards', async () => {
    const incident = await Incident.create({
      title: 'Temporary issue',
      service: 'API',
      severity: 'low',
    });

    await request(app)
      .delete(`/api/incidents/${incident._id}`)
      .expect(200);

    const res = await request(app)
      .get(`/api/incidents/${incident._id}`);

    expect(res.statusCode).toBe(404);
  });
});
