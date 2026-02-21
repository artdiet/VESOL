/**
 * Authentication middleware.
 */

import db from '../db.js';

export function requireAuth(req, res, next) {
  if (!req.session?.userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  next();
}

export async function optionalAuth(req, res, next) {
  if (req.session?.userId) {
    try {
      const user = await db('users')
        .select('id', 'email', 'name', 'role')
        .where({ id: req.session.userId })
        .first();
      if (user) req.user = user;
    } catch {
      // Silently continue without user
    }
  }
  next();
}

export function requireAdmin(req, res, next) {
  if (!req.session?.userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
}
