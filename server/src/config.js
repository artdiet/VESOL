/**
 * Server configuration — reads from environment variables.
 */

import 'dotenv/config';

export default {
  port: parseInt(process.env.PORT, 10) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  sessionSecret: process.env.SESSION_SECRET || 'dev-secret-change-me',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:8080',
  databaseUrl: process.env.DATABASE_URL || null,
};
