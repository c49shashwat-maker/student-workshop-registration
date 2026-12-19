import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import workshopRoutes from './routes/workshopRoutes.js';
import { AppError, errorHandler, notFoundHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();

  const rawClientUrl = process.env.CLIENT_URL || '';
  const allowedOrigins = rawClientUrl
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  app.use(
    cors({
      origin(origin, callback) {
        // Allow non-browser clients (curl, Postman, server-to-server)
        if (!origin) {
          return callback(null, true);
        }
        const normalizedOrigin = origin.replace(/\/+$/, '');
        if (allowedOrigins.length === 0) {
          return callback(null, process.env.NODE_ENV !== 'production');
        }
        if (allowedOrigins.includes(normalizedOrigin)) {
          return callback(null, true);
        }
        return callback(new AppError('Origin not allowed by CORS', 403));
      },
      methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (req, res) => {
    const dbStates = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting',
    };
    const readyState = mongoose.connection.readyState;

    res.status(200).json({
      success: true,
      status: 'ok',
      database: dbStates[readyState] || 'unknown',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/workshops', workshopRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
