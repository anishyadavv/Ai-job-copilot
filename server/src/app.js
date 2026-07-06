import express from 'express';
import cors from 'cors';
import env from './config/env.js';
import routes from './routes/index.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

/**
 * Express application factory — separated from server listen for testability.
 */
export function createApp() {
  const app = express();

  // Security & parsing middleware
  app.use(
    cors({
      origin: env.clientUrl,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));

  // API routes under /api
  app.use('/api', routes);

  // 404 + global error handling
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
