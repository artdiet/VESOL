/**
 * Authentication routes.
 *
 * POST /api/auth/register  — Create teacher account
 * POST /api/auth/login     — Login (sets session cookie)
 * POST /api/auth/logout    — Destroy session
 * GET  /api/auth/me        — Current user info
 *
 * TODO: Implement each handler. See agents.md for schema details.
 */

import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.post('/register', async (req, res, next) => {
  // TODO: validate input, hash password with bcrypt, insert user, set session
  res.status(501).json({ error: 'Not implemented' });
});

router.post('/login', async (req, res, next) => {
  // TODO: validate input, look up user, compare password, set session
  res.status(501).json({ error: 'Not implemented' });
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.json({ success: true });
  });
});

router.get('/me', requireAuth, async (req, res, next) => {
  // TODO: return current user info from session
  res.status(501).json({ error: 'Not implemented' });
});

export default router;
