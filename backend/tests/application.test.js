import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';
import { Application } from '../src/models/application.model.js';
import { api, registerUser, setupTestDB } from './helpers.js';

setupTestDB();

let auth;

beforeEach(async () => {
  ({ auth } = await registerUser());
});

function create(body, authHeader = auth) {
  return api().post('/api/applications').set('Authorization', authHeader).send(body);
}

describe('auth guard', () => {
  test('all application routes require a token', async () => {
    const res = await api().get('/api/applications');
    assert.equal(res.status, 401);
  });
});

describe('POST /api/applications', () => {
  test('creates an application and stores it in MongoDB', async () => {
    const res = await create({ company: 'Acme', role: 'Intern', location: 'Remote' });

    assert.equal(res.status, 201);
    assert.equal(res.body.company, 'Acme');
    assert.equal(res.body.status, 'wishlist'); // default
    assert.equal(res.body.appliedDate, null);

    const inDb = await Application.findById(res.body.id);
    assert.equal(inDb.role, 'Intern');
  });

  test('sets appliedDate automatically when created as "applied"', async () => {
    const res = await create({ company: 'Acme', role: 'Intern', status: 'applied' });
    assert.ok(res.body.appliedDate);
  });

  test('ignores attempts to set the owner from the request body', async () => {
    const other = await registerUser();
    const res = await create({ company: 'Acme', role: 'Intern', user: other.user.id });

    const inDb = await Application.findById(res.body.id);
    assert.notEqual(inDb.user.toString(), other.user.id);
  });

  test('validates required fields, status, URL and dates', async () => {
    const res = await create({
      company: '  ',
      status: 'hired',
      jobUrl: 'not a url',
      appliedDate: 'yesterday-ish',
    });

    assert.equal(res.status, 400);
    const fields = res.body.error.details.map((d) => d.field).sort();
    assert.deepEqual(fields, ['appliedDate', 'company', 'jobUrl', 'role', 'status']);
  });

  test('rejects non-http(s) job URLs such as javascript:', async () => {
    const res = await create({ company: 'Acme', role: 'Intern', jobUrl: 'javascript:alert(1)' });
    assert.equal(res.status, 400);
    assert.equal(res.body.error.details[0].field, 'jobUrl');
  });

  test('accepts empty strings for optional URL and dates', async () => {
    const res = await create({ company: 'Acme', role: 'Intern', jobUrl: '', followUpDate: '' });
    assert.equal(res.status, 201);
    assert.equal(res.body.followUpDate, null);
  });
});

describe('GET /api/applications', () => {
  beforeEach(async () => {
    await create({ company: 'Acme', role: 'Frontend Intern', status: 'applied' });
    await create({ company: 'Globex', role: 'Backend Intern', status: 'interviewing' });
    await create({ company: 'Initech', role: 'Data Analyst', status: 'applied' });
  });

  test('lists only the current user\'s applications', async () => {
    const other = await registerUser();
    await create({ company: 'Hidden Corp', role: 'Intern' }, other.auth);

    const res = await api().get('/api/applications').set('Authorization', auth);
    assert.equal(res.status, 200);
    assert.equal(res.body.total, 3);
    assert.ok(res.body.items.every((a) => a.company !== 'Hidden Corp'));
  });

  test('filters by status', async () => {
    const res = await api().get('/api/applications?status=applied').set('Authorization', auth);
    assert.equal(res.body.total, 2);
    assert.ok(res.body.items.every((a) => a.status === 'applied'));
  });

  test('searches company and role, case-insensitively', async () => {
    const res = await api().get('/api/applications?search=intern').set('Authorization', auth);
    assert.equal(res.body.total, 2);
  });

  test('treats regex characters in search as plain text', async () => {
    const res = await api().get('/api/applications?search=.*').set('Authorization', auth);
    assert.equal(res.status, 200);
    assert.equal(res.body.total, 0);
  });

  test('sorts and paginates', async () => {
    const res = await api()
      .get('/api/applications?sort=company&limit=2&page=2')
      .set('Authorization', auth);

    assert.equal(res.body.totalPages, 2);
    assert.deepEqual(res.body.items.map((a) => a.company), ['Initech']);
  });

  test('rejects invalid query parameters', async () => {
    const res = await api().get('/api/applications?status=hired&limit=500').set('Authorization', auth);
    assert.equal(res.status, 400);
  });
});

describe('GET/PATCH/DELETE /api/applications/:id', () => {
  let id;

  beforeEach(async () => {
    const res = await create({ company: 'Acme', role: 'Intern' });
    id = res.body.id;
  });

  test('gets a single application', async () => {
    const res = await api().get(`/api/applications/${id}`).set('Authorization', auth);
    assert.equal(res.status, 200);
    assert.equal(res.body.id, id);
  });

  test('updates fields and sets appliedDate when moving past wishlist', async () => {
    const res = await api()
      .patch(`/api/applications/${id}`)
      .set('Authorization', auth)
      .send({ status: 'interviewing', notes: 'Phone screen on Monday' });

    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'interviewing');
    assert.equal(res.body.notes, 'Phone screen on Monday');
    assert.ok(res.body.appliedDate);
  });

  test('rejects an empty update', async () => {
    const res = await api().patch(`/api/applications/${id}`).set('Authorization', auth).send({});
    assert.equal(res.status, 400);
  });

  test('deletes an application', async () => {
    const del = await api().delete(`/api/applications/${id}`).set('Authorization', auth);
    assert.equal(del.status, 204);
    assert.equal(await Application.countDocuments(), 0);
  });

  test('returns 404 for another user\'s application (no data leak)', async () => {
    const other = await registerUser();
    const get = await api().get(`/api/applications/${id}`).set('Authorization', other.auth);
    const del = await api().delete(`/api/applications/${id}`).set('Authorization', other.auth);

    assert.equal(get.status, 404);
    assert.equal(del.status, 404);
    assert.equal(await Application.countDocuments(), 1);
  });

  test('returns 400 for a malformed id', async () => {
    const res = await api().get('/api/applications/not-an-id').set('Authorization', auth);
    assert.equal(res.status, 400);
  });
});

describe('GET /api/applications/stats', () => {
  test('counts every status, including zeros, and upcoming follow-ups', async () => {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    const nextMonth = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

    await create({ company: 'A', role: 'R', status: 'applied', followUpDate: tomorrow });
    await create({ company: 'B', role: 'R', status: 'applied', followUpDate: nextMonth });
    await create({ company: 'C', role: 'R', status: 'rejected', followUpDate: tomorrow });

    const res = await api().get('/api/applications/stats').set('Authorization', auth);

    assert.equal(res.status, 200);
    assert.equal(res.body.total, 3);
    assert.deepEqual(res.body.byStatus, {
      wishlist: 0,
      applied: 2,
      interviewing: 0,
      offer: 0,
      rejected: 1,
    });
    // Only "A": B is outside the 7-day window, C is closed.
    assert.equal(res.body.upcomingFollowUps, 1);
  });
});
