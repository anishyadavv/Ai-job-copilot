import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { validateEnv } from './config/env.js';
import env from './config/env.js';

/**
 * Server entry point — connects DB, starts HTTP listener, handles graceful shutdown.
 */
async function startServer() {
  validateEnv();

  await connectDatabase();

  const app = createApp();

  const server = app.listen(env.port, () => {
    console.log(`[server] Running on http://localhost:${env.port}`);
    console.log(`[server] API base: http://localhost:${env.port}/api`);
  });

  const shutdown = async (signal) => {
    console.log(`\n[server] ${signal} received. Shutting down...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

startServer().catch((err) => {
  console.error('[server] Failed to start:', err);
  process.exit(1);
});
