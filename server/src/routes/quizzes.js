/**
 * Quiz template CRUD routes.
 *
 * GET    /api/quizzes      — List teacher's templates
 * POST   /api/quizzes      — Create template
 * GET    /api/quizzes/:id   — Get template detail
 * PUT    /api/quizzes/:id   — Update template
 * DELETE /api/quizzes/:id   — Delete template
 *
 * TODO: Implement handlers. All routes require authentication.
 */

import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

router.get('/', async (req, res, next) => {
  // TODO: query quiz_templates WHERE teacher_id = req.session.userId
  res.status(501).json({ error: 'Not implemented' });
});

router.post('/', async (req, res, next) => {
  // TODO: validate body (name, question_types array), insert template
  res.status(501).json({ error: 'Not implemented' });
});

router.get('/:id', async (req, res, next) => {
  // TODO: fetch template by ID, verify ownership
  res.status(501).json({ error: 'Not implemented' });
});

router.put('/:id', async (req, res, next) => {
  // TODO: validate body, update template, verify ownership
  res.status(501).json({ error: 'Not implemented' });
});

router.delete('/:id', async (req, res, next) => {
  // TODO: delete template, verify ownership
  res.status(501).json({ error: 'Not implemented' });
});

export default router;
