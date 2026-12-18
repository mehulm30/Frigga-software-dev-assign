import { User } from '../models/user.model.js';
import { AppError } from '../utils/AppError.js';
import { signToken } from '../utils/jwt.js';

/**
 * Business logic for accounts. Services know nothing about HTTP (no req/res):
 * they take plain values, return plain results and throw AppError on failure.
 */

export async function registerUser({ name, email, password }) {
  // Friendly check first; the unique index still guards against a race (mapped to 409).
  if (await User.exists({ email })) {
    throw AppError.conflict('An account with this email already exists');
  }

  const user = await User.create({ name, email, password });
  return { user, token: signToken(user.id) };
}

export async function loginUser({ email, password }) {
  const user = await User.findOne({ email }).select('+password');

  // Same message for "no such user" and "wrong password" so emails cannot be enumerated.
  if (!user || !(await user.comparePassword(password))) {
    throw AppError.unauthorized('Invalid email or password');
  }

  return { user, token: signToken(user.id) };
}

export async function findUserById(id) {
  return User.findById(id);
}
