/**
 * VESOL API Server - Entry Point
 *
 * Express server serving the quiz management API.
 * Also serves the frontend static files in production.
 */

import express from 'express';
import cors from 'cors';
import session from 'express-session';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import config from './config.js';
import db from './db.js';
import authRoutes from './routes/auth.js';
import sessionRoutes from './routes/sessions.js';
import { errorHandler } from './middleware/errors.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();

// --- Middleware ---
app.use(cors({ origin: config.frontendUrl, credentials: true }));
app.use(express.json());
app.use(session({
  secret: config.sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: config.nodeEnv === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
  },
}));

// --- Health check ---
app.get('/api/health', async (req, res) => {
  try {
    await db.raw('SELECT 1');
    res.json({ status: 'ok', version: '0.1.0', database: 'connected' });
  } catch {
    res.status(503).json({ status: 'error', database: 'disconnected' });
  }
});

// --- API Routes ---
app.use('/api/auth', authRoutes);
app.use('/api/sessions', sessionRoutes);

// --- Serve frontend in production ---
if (config.nodeEnv === 'production') {
  const frontendPath = resolve(__dirname, '../../');
  app.use(express.static(frontendPath));
  app.get('*', (req, res) => {
    res.sendFile(resolve(frontendPath, 'index.html'));
  });
}

// --- Error handler ---
app.use(errorHandler);

// --- Start ---
app.listen(config.port, () => {
  console.log(`VESOL API running on http://localhost:${config.port} [${config.nodeEnv}]`);
});

export default app;
