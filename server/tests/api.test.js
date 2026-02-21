/**
 * VESOL API Integration Tests
 *
 * Tests auth and session endpoints against a real SQLite database.
 * Run with: node --test tests/api.test.js
 */

import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';

const BASE = 'http://localhost:3000';
let cookies = '';

function request(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE);
    const opts = {
      method,
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      headers: {
        'Content-Type': 'application/json',
        ...(cookies ? { Cookie: cookies } : {}),
      },
    };

    const req = http.request(opts, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        // Capture set-cookie header
        const setCookie = res.headers['set-cookie'];
        if (setCookie) {
          cookies = setCookie.map(c => c.split(';')[0]).join('; ');
        }

        let json;
        try { json = JSON.parse(data); } catch { json = data; }
        resolve({ status: res.statusCode, body: json });
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

describe('Health Check', () => {
  it('GET /api/health returns ok', async () => {
    const res = await request('GET', '/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.database, 'connected');
  });
});

describe('Authentication', () => {
  const email = `test-${Date.now()}@example.com`;
  const password = 'testpass123';
  const name = 'Test Teacher';

  it('POST /api/auth/register creates account', async () => {
    const res = await request('POST', '/api/auth/register', { email, password, name });
    assert.equal(res.status, 201);
    assert.equal(res.body.email, email);
    assert.equal(res.body.name, name);
    assert.equal(res.body.role, 'teacher');
    assert.ok(res.body.id);
  });

  it('GET /api/auth/me returns current user', async () => {
    const res = await request('GET', '/api/auth/me');
    assert.equal(res.status, 200);
    assert.equal(res.body.email, email);
    assert.equal(res.body.name, name);
  });

  it('POST /api/auth/register rejects duplicate email', async () => {
    const res = await request('POST', '/api/auth/register', { email, password, name });
    assert.equal(res.status, 409);
  });

  it('POST /api/auth/logout destroys session', async () => {
    const res = await request('POST', '/api/auth/logout');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
  });

  it('GET /api/auth/me returns 401 after logout', async () => {
    cookies = '';
    const res = await request('GET', '/api/auth/me');
    assert.equal(res.status, 401);
  });

  it('POST /api/auth/login with correct credentials', async () => {
    const res = await request('POST', '/api/auth/login', { email, password });
    assert.equal(res.status, 200);
    assert.equal(res.body.email, email);
  });

  it('POST /api/auth/login with wrong password', async () => {
    const res = await request('POST', '/api/auth/login', { email, password: 'wrong' });
    assert.equal(res.status, 401);
  });

  it('POST /api/auth/register validates input', async () => {
    const res = await request('POST', '/api/auth/register', { email: 'bad', password: '12', name: '' });
    assert.equal(res.status, 400);
    assert.ok(res.body.details);
  });
});

describe('Quiz Sessions', () => {
  it('POST /api/sessions saves results', async () => {
    const res = await request('POST', '/api/sessions', {
      studentName: 'Alice',
      questionTypes: [1, 2, 3, 4, 5],
      correctCount: 4,
      totalCount: 5,
      averageTime: 3.5,
      answers: [
        { questionIndex: 0, typeId: 1, correct: true, timeSeconds: 2.1 },
        { questionIndex: 1, typeId: 2, correct: true, timeSeconds: 3.4 },
        { questionIndex: 2, typeId: 3, correct: true, timeSeconds: 4.2 },
        { questionIndex: 3, typeId: 4, correct: false, timeSeconds: null },
        { questionIndex: 4, typeId: 5, correct: true, timeSeconds: 3.8 },
      ],
    });
    assert.equal(res.status, 201);
    assert.ok(res.body.id);
    assert.equal(res.body.correctCount, 4);
    assert.equal(res.body.totalCount, 5);
    assert.equal(res.body.percentage, 80);
  });

  it('POST /api/sessions saves without student name', async () => {
    const res = await request('POST', '/api/sessions', {
      questionTypes: [7, 8],
      correctCount: 1,
      totalCount: 2,
      averageTime: 5.0,
      answers: [
        { questionIndex: 0, typeId: 7, correct: true, timeSeconds: 5.0 },
        { questionIndex: 1, typeId: 8, correct: false, timeSeconds: null },
      ],
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.percentage, 50);
  });

  it('GET /api/sessions lists sessions', async () => {
    const res = await request('GET', '/api/sessions');
    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body));
    assert.ok(res.body.length >= 2);

    const first = res.body[0];
    assert.ok(first.id);
    assert.ok('correct_count' in first);
    assert.ok('total_count' in first);
    assert.ok('percentage' in first);
  });

  it('GET /api/sessions/:id returns detail with answers', async () => {
    const list = await request('GET', '/api/sessions');
    const id = list.body[0].id;

    const res = await request('GET', `/api/sessions/${id}`);
    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body.answers));
    assert.ok(Array.isArray(res.body.question_types));
    assert.ok('percentage' in res.body);
  });

  it('GET /api/sessions/:id returns 404 for wrong ID', async () => {
    const res = await request('GET', '/api/sessions/99999');
    assert.equal(res.status, 404);
  });

  it('POST /api/sessions validates input', async () => {
    const res = await request('POST', '/api/sessions', { bad: 'data' });
    assert.equal(res.status, 400);
  });

  it('Sessions require auth', async () => {
    const savedCookies = cookies;
    cookies = '';
    const res = await request('GET', '/api/sessions');
    assert.equal(res.status, 401);
    cookies = savedCookies;
  });
});
