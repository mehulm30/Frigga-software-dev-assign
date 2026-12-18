import mongoose from 'mongoose';
import { ZodError } from 'zod';
import { config } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export function notFound(req, _res, next) {
  next(AppError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

/**
 * Converts every error into a consistent JSON shape:
 *   { error: { message, details? } }
 * Known errors map to 4xx. Anything else is logged and returned as a generic 500
 * so internal details never leak to the client.
 */
// Express recognises error middleware by its 4 parameters, so `_next` must stay.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  const { status, message, details } = toHttpError(err);

  if (status >= 500 && !config.isTest) {
    console.error(err);
  }

  const body = { error: { message } };
  if (details) body.error.details = details;
  res.status(status).json(body);
}

function toHttpError(err) {
  if (err instanceof AppError) {
    return { status: err.statusCode, message: err.message, details: err.details };
  }

  if (err instanceof ZodError) {
    return {
      status: 400,
      message: 'Validation failed',
      details: err.issues.map((issue) => ({
        field: issue.path.join('.') || null,
        message: issue.message,
      })),
    };
  }

  // Malformed JSON body (thrown by express.json()).
  if (err.type === 'entity.parse.failed') {
    return { status: 400, message: 'Request body is not valid JSON' };
  }

  if (err instanceof mongoose.Error.CastError) {
    return { status: 400, message: `Invalid ${err.path}: ${err.value}` };
  }

  if (err instanceof mongoose.Error.ValidationError) {
    return {
      status: 400,
      message: 'Validation failed',
      details: Object.values(err.errors).map((e) => ({ field: e.path, message: e.message })),
    };
  }

  // Duplicate key from a unique index (e.g. email already registered).
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return { status: 409, message: `That ${field} is already in use` };
  }

  if (err.name === 'TokenExpiredError') {
    return { status: 401, message: 'Session expired, please log in again' };
  }
  if (err.name === 'JsonWebTokenError') {
    return { status: 401, message: 'Invalid authentication token' };
  }

  return { status: 500, message: 'Something went wrong on our side' };
}
