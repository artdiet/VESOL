/**
 * Student management routes.
 *
 * GET    /api/students      — List teacher's students
 * POST   /api/students      — Add student
 * PUT    /api/students/:id  — Update student name
 * DELETE /api/students/:id  — Remove student
 *
 * Note: Students are names only (no accounts). These are minors —
 * do not store PII beyond first name / display name.
 *
 * TODO: Implement handlers. All routes require authentication.
 */

import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

router.get('/', async (req, res, next) => {
  res.status(501).json({ error: 'Not implemented' });
});

router.post('/', async (req, res, next) => {
  res.status(501).json({ error: 'Not implemented' });
});

router.put('/:id', async (req, res, next) => {
  res.status(501).json({ error: 'Not implemented' });
});

router.delete('/:id', async (req, res, next) => {
  res.status(501).json({ error: 'Not implemented' });
});

export default router;
