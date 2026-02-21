/**
 * Quiz session (results) routes.
 *
 * POST /api/sessions      — Save completed quiz results
 * GET  /api/sessions      — List past sessions (filterable)
 * GET  /api/sessions/:id  — Get session detail with per-question answers
 */

import { Router } from 'express';
import { z } from 'zod';
import db from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();
router.use(requireAuth);

const answerSchema = z.object({
  questionIndex: z.number().int().min(0),
  typeId: z.number().int().min(1).max(13),
  correct: z.boolean(),
  timeSeconds: z.number().min(0).nullable().optional(),
});

const createSessionSchema = z.object({
  studentName: z.string().optional().default(''),
  questionTypes: z.array(z.number().int().min(1).max(13)).min(1),
  correctCount: z.number().int().min(0),
  totalCount: z.number().int().min(1),
  averageTime: z.number().min(0).nullable().optional(),
  answers: z.array(answerSchema).min(1),
});

// POST /api/sessions — save completed quiz results
router.post('/', validate(createSessionSchema), async (req, res, next) => {
  try {
    const {
      studentName,
      questionTypes,
      correctCount,
      totalCount,
      averageTime,
      answers,
    } = req.validated;

    const teacherId = req.session.userId;

    // Look up or create student if name provided
    let studentId = null;
    if (studentName && studentName.trim()) {
      let student = await db('students')
        .where({ teacher_id: teacherId, name: studentName.trim() })
        .first();

      if (!student) {
        const [id] = await db('students').insert({
          teacher_id: teacherId,
          name: studentName.trim(),
        });
        studentId = id;
      } else {
        studentId = student.id;
      }
    }

    // Insert session
    const [sessionId] = await db('quiz_sessions').insert({
      teacher_id: teacherId,
      student_id: studentId,
      question_types: JSON.stringify(questionTypes),
      correct_count: correctCount,
      total_count: totalCount,
      average_time: averageTime || null,
    });

    // Insert per-question answers
    if (answers.length > 0) {
      const answerRows = answers.map(a => ({
        session_id: sessionId,
        question_index: a.questionIndex,
        type_id: a.typeId,
        correct: a.correct ? 1 : 0,
        time_seconds: a.timeSeconds || null,
      }));
      await db('session_answers').insert(answerRows);
    }

    res.status(201).json({
      id: sessionId,
      correctCount,
      totalCount,
      percentage: Math.round((correctCount / totalCount) * 100),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/sessions — list past sessions
router.get('/', async (req, res, next) => {
  try {
    const teacherId = req.session.userId;
    const { student_id, limit = 50, offset = 0 } = req.query;

    let query = db('quiz_sessions')
      .leftJoin('students', 'quiz_sessions.student_id', 'students.id')
      .select(
        'quiz_sessions.id',
        'quiz_sessions.student_id',
        'students.name as student_name',
        'quiz_sessions.correct_count',
        'quiz_sessions.total_count',
        'quiz_sessions.average_time',
        'quiz_sessions.completed_at',
      )
      .where('quiz_sessions.teacher_id', teacherId)
      .orderBy('quiz_sessions.completed_at', 'desc')
      .limit(Math.min(parseInt(limit, 10) || 50, 100))
      .offset(parseInt(offset, 10) || 0);

    if (student_id) {
      query = query.where('quiz_sessions.student_id', student_id);
    }

    const sessions = await query;

    const result = sessions.map(s => ({
      ...s,
      percentage: s.total_count > 0
        ? Math.round((s.correct_count / s.total_count) * 100)
        : 0,
    }));

    res.json(result);
  } catch (err) {
    next(err);
  }
});

// GET /api/sessions/:id — session detail with answers
router.get('/:id', async (req, res, next) => {
  try {
    const teacherId = req.session.userId;
    const sessionId = parseInt(req.params.id, 10);

    const session = await db('quiz_sessions')
      .leftJoin('students', 'quiz_sessions.student_id', 'students.id')
      .select(
        'quiz_sessions.*',
        'students.name as student_name',
      )
      .where('quiz_sessions.id', sessionId)
      .where('quiz_sessions.teacher_id', teacherId)
      .first();

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const answers = await db('session_answers')
      .where({ session_id: sessionId })
      .orderBy('question_index');

    res.json({
      ...session,
      question_types: JSON.parse(session.question_types),
      percentage: session.total_count > 0
        ? Math.round((session.correct_count / session.total_count) * 100)
        : 0,
      answers,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
