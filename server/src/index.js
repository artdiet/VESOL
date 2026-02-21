/**
 * VESOL API Server - Entry Point
 *
 * Express server serving the quiz management API.
 * Also serves the frontend static files in production.
 */

import express from 'express';
import cors from 'cors';
import session from 'express-session';
import config from './config.js';
// import authRoutes from './routes/auth.js';
// import quizRoutes from './routes/quizzes.js';
// import sessionRoutes from './routes/sessions.js';
// import studentRoutes from './routes/students.js';
// import reportRoutes from './routes/reports.js';
// import { errorHandler } from './middleware/errors.js';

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
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', version: '0.1.0' });
});

// --- API Routes (uncomment as implemented) ---
// app.use('/api/auth', authRoutes);
// app.use('/api/quizzes', quizRoutes);
// app.use('/api/sessions', sessionRoutes);
// app.use('/api/students', studentRoutes);
// app.use('/api/reports', reportRoutes);

// --- Serve frontend in production ---
if (config.nodeEnv === 'production') {
  app.use(express.static('../'));
}

// --- Error handler ---
// app.use(errorHandler);

// --- Start ---
app.listen(config.port, () => {
  console.log(`VESOL API running on http://localhost:${config.port} [${config.nodeEnv}]`);
});

export default app;
