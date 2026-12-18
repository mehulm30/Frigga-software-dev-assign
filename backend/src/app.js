import cors from 'cors';
import express from 'express';
import morgan from 'morgan';
import { config } from './config/env.js';
import { errorHandler, notFound } from './middleware/error.middleware.js';
import apiRoutes from './routes/index.js';

/**
 * Builds the Express app without starting a server or connecting to MongoDB.
 * Keeping this separate from server.js lets the tests import the app directly.
 */
export function createApp() {
  const app = express();

  app.use(cors({ origin: config.clientOrigins }));
  app.use(express.json({ limit: '100kb' }));
  if (!config.isTest) app.use(morgan('dev'));

  app.use('/api', apiRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
