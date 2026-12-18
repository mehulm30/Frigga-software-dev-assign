import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';

export function signToken(userId) {
  return jwt.sign({ sub: userId }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
}

/** Returns the payload, or throws JsonWebTokenError / TokenExpiredError (mapped to 401). */
export function verifyToken(token) {
  return jwt.verify(token, config.jwtSecret);
}
