const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../app');
const Issue = require('../models/Issue');

let mongod;
beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});
afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});
beforeEach(() => Issue.deleteMany({}));

// createdAt is set explicitly so sort tests do not depend on timing
const seed = (items) =>
  Issue.insertMany(items.map((item, i) => ({ createdAt: new Date(2024, 0, i + 1), ...item })));
const titles = (res) => res.body.map((i) => i.title);

describe('POST /api/issues', () => {
  it('creates an issue with defaults and trims the title', async () => {
    const res = await request(app).post('/api/issues').send({ title: '  Login broken  ' });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ title: 'Login broken', priority: 'medium', status: 'open', assignee: '' });
    expect(res.body.createdAt).toBeDefined();
  });

  it('rejects a missing title with field details', async () => {
    const res = await request(app).post('/api/issues').send({});
    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe('Validation failed');
    expect(res.body.error.details.title).toBeDefined();
  });

  it('rejects a whitespace-only title', async () => {
    const res = await request(app).post('/api/issues').send({ title: '   ' });
    expect(res.status).toBe(400);
    expect(res.body.error.details.title).toBe('Title is required');
  });

  it('rejects a title over 120 characters', async () => {
    const res = await request(app).post('/api/issues').send({ title: 'x'.repeat(121) });
    expect(res.status).toBe(400);
  });

  it('rejects invalid priority and status', async () => {
    const res = await request(app).post('/api/issues').send({ title: 'a', priority: 'urgent', status: 'x' });
    expect(res.status).toBe(400);
    expect(Object.keys(res.body.error.details)).toEqual(expect.arrayContaining(['priority', 'status']));
  });

  it('does not save unknown fields', async () => {
    const res = await request(app).post('/api/issues').send({ title: 'a', admin: true });
    expect(res.status).toBe(201);
    expect(res.body.admin).toBeUndefined();
  });

  it('returns 400 for malformed JSON', async () => {
    const res = await request(app).post('/api/issues').set('Content-Type', 'application/json').send('{"title": ');
    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe('Malformed JSON in request body');
  });
});

describe('GET /api/issues', () => {
  it('returns an empty list when there are no issues', async () => {
    const res = await request(app).get('/api/issues');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('filters by status and priority', async () => {
    await seed([
      { title: 'a', status: 'open', priority: 'high' },
      { title: 'b', status: 'done', priority: 'high' },
      { title: 'c', status: 'done', priority: 'low' },
    ]);
    expect(titles(await request(app).get('/api/issues?status=done&priority=high'))).toEqual(['b']);
    expect((await request(app).get('/api/issues?status=done')).body).toHaveLength(2);
  });

  it('rejects an invalid filter value', async () => {
    const res = await request(app).get('/api/issues?status=blocked');
    expect(res.status).toBe(400);
  });

  it('searches titles case-insensitively', async () => {
    await seed([{ title: 'Login page crash' }, { title: 'Slow dashboard' }]);
    expect(titles(await request(app).get('/api/issues?q=LOGIN'))).toEqual(['Login page crash']);
  });

  it('treats regex characters in search as plain text', async () => {
    await seed([{ title: 'a.b' }, { title: 'axb' }, { title: 'fix (urgent)' }]);
    expect(titles(await request(app).get('/api/issues?q=a.b'))).toEqual(['a.b']);
    const res = await request(app).get('/api/issues?q=(');
    expect(res.status).toBe(200);
    expect(titles(res)).toEqual(['fix (urgent)']);
  });

  it('sorts newest first by default, and oldest on request', async () => {
    await seed([{ title: 'first' }, { title: 'second' }, { title: 'third' }]);
    expect(titles(await request(app).get('/api/issues'))).toEqual(['third', 'second', 'first']);
    expect(titles(await request(app).get('/api/issues?sort=oldest'))).toEqual(['first', 'second', 'third']);
  });

  it('sorts by priority high to low, newest first within a priority', async () => {
    await seed([
      { title: 'low1', priority: 'low' },
      { title: 'high1', priority: 'high' },
      { title: 'med1', priority: 'medium' },
      { title: 'high2', priority: 'high' },
    ]);
    expect(titles(await request(app).get('/api/issues?sort=priority'))).toEqual(['high2', 'high1', 'med1', 'low1']);
  });

  it('combines search, filter and sort', async () => {
    await seed([
      { title: 'bug one', status: 'open' },
      { title: 'bug two', status: 'open' },
      { title: 'bug three', status: 'done' },
    ]);
    expect(titles(await request(app).get('/api/issues?q=bug&status=open&sort=oldest'))).toEqual(['bug one', 'bug two']);
  });
});

describe('GET /api/issues/:id', () => {
  it('returns one issue', async () => {
    const [issue] = await seed([{ title: 'a' }]);
    const res = await request(app).get(`/api/issues/${issue.id}`);
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('a');
  });

  it('returns 404 for a valid id that does not exist', async () => {
    const res = await request(app).get(`/api/issues/${new mongoose.Types.ObjectId()}`);
    expect(res.status).toBe(404);
    expect(res.body.error.message).toBe('Issue not found');
  });

  it('returns 400 for an invalid id', async () => {
    const res = await request(app).get('/api/issues/not-an-id');
    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe('Invalid issue id');
  });
});

describe('PATCH /api/issues/:id', () => {
  it('updates fields and bumps updatedAt', async () => {
    const [issue] = await seed([{ title: 'a' }]);
    const res = await request(app).patch(`/api/issues/${issue.id}`).send({ status: 'done', assignee: 'Sam' });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ title: 'a', status: 'done', assignee: 'Sam' });
    expect(new Date(res.body.updatedAt) > issue.updatedAt).toBe(true);
  });

  it('rejects invalid values and empty bodies', async () => {
    const [issue] = await seed([{ title: 'a' }]);
    expect((await request(app).patch(`/api/issues/${issue.id}`).send({ status: 'nope' })).status).toBe(400);
    expect((await request(app).patch(`/api/issues/${issue.id}`).send({})).status).toBe(400);
    expect((await request(app).patch(`/api/issues/${issue.id}`).send({ title: '' })).status).toBe(400);
  });

  it('returns 404 for a missing issue and 400 for a bad id', async () => {
    const missing = await request(app).patch(`/api/issues/${new mongoose.Types.ObjectId()}`).send({ status: 'done' });
    expect(missing.status).toBe(404);
    expect((await request(app).patch('/api/issues/123').send({ status: 'done' })).status).toBe(400);
  });
});

describe('DELETE /api/issues/:id', () => {
  it('deletes an issue', async () => {
    const [issue] = await seed([{ title: 'a' }]);
    expect((await request(app).delete(`/api/issues/${issue.id}`)).status).toBe(204);
    expect(await Issue.countDocuments()).toBe(0);
  });

  it('returns 404 when deleting twice', async () => {
    const [issue] = await seed([{ title: 'a' }]);
    await request(app).delete(`/api/issues/${issue.id}`);
    expect((await request(app).delete(`/api/issues/${issue.id}`)).status).toBe(404);
  });
});

describe('GET /api/issues/stats', () => {
  it('returns zeros when empty', async () => {
    const res = await request(app).get('/api/issues/stats');
    expect(res.body).toEqual({ open: 0, in_progress: 0, done: 0 });
  });

  it('counts issues per status', async () => {
    await seed([{ title: 'a' }, { title: 'b' }, { title: 'c', status: 'in_progress' }, { title: 'd', status: 'done' }]);
    const res = await request(app).get('/api/issues/stats');
    expect(res.body).toEqual({ open: 2, in_progress: 1, done: 1 });
  });
});

describe('unknown routes', () => {
  it('returns a JSON 404', async () => {
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.error.message).toMatch(/Route not found/);
  });
});
