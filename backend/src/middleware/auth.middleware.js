import { findUserById } from '../services/auth.service.js';
import { AppError } from '../utils/AppError.js';
import { verifyToken } from '../utils/jwt.js';

/**
 * Requires a valid "Authorization: Bearer <token>" header.
 * On success, req.user is the authenticated User document.
 */
export async function requireAuth(req, _res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw AppError.unauthorized();
  }

  // Throws JsonWebTokenError / TokenExpiredError, which the error middleware maps to 401.
  const payload = verifyToken(token);

  // The token may outlive the account, so confirm the user still exists.
  const user = await findUserById(payload.sub);
  if (!user) {
    throw AppError.unauthorized('User no longer exists');
  }

  req.user = user;
  next();
}
