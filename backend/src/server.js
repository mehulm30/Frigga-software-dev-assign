import { createApp } from './app.js';
import { assertEnv, config } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';

async function start() {
  assertEnv();
  await connectDB(config.mongoUri);
  console.log('Connected to MongoDB');

  const server = createApp().listen(config.port, () => {
    console.log(`API listening on http://localhost:${config.port}`);
  });

  const shutdown = async (signal) => {
    console.log(`${signal} received, shutting down`);
    server.close();
    await disconnectDB();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
