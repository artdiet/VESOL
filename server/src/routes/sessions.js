/**
 * Quiz session (results) routes.
 *
 * POST /api/sessions      — Save completed quiz results
 * GET  /api/sessions      — List past sessions (filterable by student, date)
 * GET  /api/sessions/:id  — Get session detail with per-question answers
 *
 * TODO: Implement handlers. All routes require authentication.
 */

import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

router.post('/', async (req, res, next) => {
  // TODO: validate body (question_types, correct_count, total_count, answers[])
  // Insert into quiz_sessions + session_answers
  res.status(501).json({ error: 'Not implemented' });
});

router.get('/', async (req, res, next) => {
  // TODO: query sessions for teacher, support ?student_id and ?date filters
  res.status(501).json({ error: 'Not implemented' });
});

router.get('/:id', async (req, res, next) => {
  // TODO: fetch session + answers, verify ownership
  res.status(501).json({ error: 'Not implemented' });
});

export default router;
