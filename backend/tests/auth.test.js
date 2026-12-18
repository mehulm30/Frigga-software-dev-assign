import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { User } from '../src/models/user.model.js';
import { api, registerUser, setupTestDB } from './helpers.js';

setupTestDB();

describe('POST /api/auth/register', () => {
  test('creates a user, returns a token and never returns the password', async () => {
    const res = await api()
      .post('/api/auth/register')
      .send({ name: 'Ada', email: 'ADA@Example.com ', password: 'password123' });

    assert.equal(res.status, 201);
    assert.ok(res.body.token);
    assert.equal(res.body.user.email, 'ada@example.com'); // trimmed + lowercased
    assert.equal(res.body.user.password, undefined);

    // Stored hashed, not in plain text.
    const stored = await User.findOne({ email: 'ada@example.com' }).select('+password');
    assert.notEqual(stored.password, 'password123');
    assert.match(stored.password, /^\$2[aby]\$/);
  });

  test('rejects a duplicate email with 409', async () => {
    await registerUser({ email: 'dup@example.com' });
    const res = await api()
      .post('/api/auth/register')
      .send({ name: 'Other', email: 'dup@example.com', password: 'password123' });

    assert.equal(res.status, 409);
  });

  test('returns field-level validation errors', async () => {
    const res = await api()
      .post('/api/auth/register')
      .send({ name: '', email: 'not-an-email', password: 'short' });

    assert.equal(res.status, 400);
    const fields = res.body.error.details.map((d) => d.field).sort();
    assert.deepEqual(fields, ['email', 'name', 'password']);
  });
});

describe('POST /api/auth/login', () => {
  test('logs in with correct credentials', async () => {
    await registerUser({ email: 'login@example.com' });
    const res = await api()
      .post('/api/auth/login')
      .send({ email: 'login@example.com', password: 'password123' });

    assert.equal(res.status, 200);
    assert.ok(res.body.token);
  });

  test('uses the same message for an unknown email and a wrong password', async () => {
    await registerUser({ email: 'known@example.com' });

    const wrongPassword = await api()
      .post('/api/auth/login')
      .send({ email: 'known@example.com', password: 'wrong-password' });
    const unknownEmail = await api()
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: 'password123' });

    assert.equal(wrongPassword.status, 401);
    assert.equal(unknownEmail.status, 401);
    assert.equal(wrongPassword.body.error.message, unknownEmail.body.error.message);
  });
});

describe('GET /api/auth/me', () => {
  test('returns the current user for a valid token', async () => {
    const { auth, user } = await registerUser();
    const res = await api().get('/api/auth/me').set('Authorization', auth);

    assert.equal(res.status, 200);
    assert.equal(res.body.user.id, user.id);
  });

  test('rejects missing and malformed tokens', async () => {
    const missing = await api().get('/api/auth/me');
    const malformed = await api().get('/api/auth/me').set('Authorization', 'Bearer abc.def.ghi');

    assert.equal(missing.status, 401);
    assert.equal(malformed.status, 401);
  });
});

describe('general error handling', () => {
  test('returns 400 for a malformed JSON body', async () => {
    const res = await api()
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": ');

    assert.equal(res.status, 400);
    assert.equal(res.body.error.message, 'Request body is not valid JSON');
  });

  test('returns 404 JSON for unknown routes', async () => {
    const res = await api().get('/api/does-not-exist');
    assert.equal(res.status, 404);
    assert.ok(res.body.error.message);
  });
});
