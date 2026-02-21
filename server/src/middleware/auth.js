/**
 * Authentication middleware.
 *
 * TODO: Implement session-based auth check.
 * - requireAuth: rejects unauthenticated requests with 401
 * - optionalAuth: populates req.user if session exists, continues regardless
 * - requireAdmin: rejects non-admin users with 403
 */

export function requireAuth(req, res, next) {
  if (!req.session?.userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  next();
}

export function optionalAuth(req, res, next) {
  // Populate req.user from session if available
  // TODO: Look up user from DB by req.session.userId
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
