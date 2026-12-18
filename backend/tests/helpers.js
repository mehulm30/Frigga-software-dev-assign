import { after, afterEach, before } from 'node:test';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';

/**
 * Starts a throwaway in-memory MongoDB for the current test file and
 * wipes every collection between tests so tests never depend on each other.
 */
export function setupTestDB() {
  let mongo;

  before(async () => {
    mongo = await MongoMemoryServer.create();
    await connectDB(mongo.getUri());
  });

  afterEach(async () => {
    const collections = await mongoose.connection.db.collections();
    await Promise.all(collections.map((c) => c.deleteMany({})));
  });

  after(async () => {
    await disconnectDB();
    await mongo.stop();
  });
}

export const app = createApp();
export const api = () => request(app);

let counter = 0;

/** Registers a fresh user and returns { user, token, auth } where auth is the header value. */
export async function registerUser(overrides = {}) {
  counter += 1;
  const res = await api()
    .post('/api/auth/register')
    .send({
      name: 'Test User',
      email: `user${counter}@example.com`,
      password: 'password123',
      ...overrides,
    });
  return { ...res.body, auth: `Bearer ${res.body.token}` };
}
