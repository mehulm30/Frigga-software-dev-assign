import { Router } from 'express';
import mongoose from 'mongoose';
import applicationRoutes from './application.routes.js';
import authRoutes from './auth.routes.js';

/** All API routes, mounted under /api in app.js. */
const router = Router();

router.get('/health', (_req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(dbReady ? 200 : 503).json({ status: dbReady ? 'ok' : 'degraded', db: dbReady });
});

router.use('/auth', authRoutes);
router.use('/applications', applicationRoutes);

export default router;
