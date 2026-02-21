/**
 * Analytics and reporting routes.
 *
 * GET /api/reports/summary       — Aggregate stats for teacher
 * GET /api/reports/student/:id   — Per-student progress over time
 * GET /api/reports/standards     — SOL standards alignment report
 *
 * TODO: Implement handlers. All routes require authentication.
 */

import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

router.get('/summary', async (req, res, next) => {
  // TODO: aggregate across all sessions for this teacher
  res.status(501).json({ error: 'Not implemented' });
});

router.get('/student/:id', async (req, res, next) => {
  // TODO: per-student sessions over time
  res.status(501).json({ error: 'Not implemented' });
});

router.get('/standards', async (req, res, next) => {
  // TODO: map question types to SOL standards, show mastery
  res.status(501).json({ error: 'Not implemented' });
});

export default router;
