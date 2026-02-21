/**
 * VESOL Test Prep - API Client
 *
 * Wraps fetch calls to the backend. Detects whether the server is available
 * and falls back to offline mode gracefully. The frontend works standalone
 * when no server is running — this module simply adds persistence.
 */

const DEFAULT_BASE = 'http://localhost:3000';

let baseUrl = DEFAULT_BASE;
let serverAvailable = false;
let currentUser = null;

async function request(path, options = {}) {
  const url = `${baseUrl}${path}`;
  const res = await fetch(url, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });

  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data.error || `HTTP ${res.status}`);
    err.status = res.status;
    err.details = data.details;
    throw err;
  }
  return data;
}

/** Probe server availability. Call once at startup. */
export async function checkServer() {
  try {
    const data = await request('/api/health');
    serverAvailable = data.status === 'ok';
  } catch {
    serverAvailable = false;
  }
  return serverAvailable;
}

export function isOnline() {
  return serverAvailable;
}

export function getUser() {
  return currentUser;
}

/** Try to restore session from existing cookie. */
export async function restoreSession() {
  if (!serverAvailable) return null;
  try {
    currentUser = await request('/api/auth/me');
    return currentUser;
  } catch {
    currentUser = null;
    return null;
  }
}

export async function register(email, password, name) {
  const user = await request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, password, name }),
  });
  currentUser = user;
  return user;
}

export async function login(email, password) {
  const user = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  currentUser = user;
  return user;
}

export async function logout() {
  await request('/api/auth/logout', { method: 'POST' });
  currentUser = null;
}

export async function saveSession(sessionData) {
  return request('/api/sessions', {
    method: 'POST',
    body: JSON.stringify(sessionData),
  });
}

export async function listSessions(params = {}) {
  const qs = new URLSearchParams(params).toString();
  return request(`/api/sessions${qs ? '?' + qs : ''}`);
}

export async function getSession(id) {
  return request(`/api/sessions/${id}`);
}
