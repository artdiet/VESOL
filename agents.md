# VESOL - Agent Development Guide

This document provides context for AI coding assistants (Claude Code, Copilot, Cursor, etc.) working on this project. Read `CLAUDE.md` first for project overview and architecture.

## Current State (v1.0)

The frontend is complete and functional:
- Single-page app with setup → quiz → results flow
- 13 question types with visual aids (emoji, images, graphs)
- Pure frontend, no backend, no auth, no persistence
- ES modules, CSS custom properties, no build tools
- Tests: `npm test` (3,023 logic assertions) + `test-visual.html` (browser)

## Planned Features — Prioritized Roadmap

### Phase 1: Backend Foundation (Next)

**Goal:** Add a Node.js/Express API server that the frontend can optionally connect to. The frontend must continue working standalone (offline/static mode).

#### 1.1 Project Scaffolding
- `server/` directory with its own `package.json`
- Express server with CORS, JSON body parsing
- SQLite for development, PostgreSQL adapter for production
- Environment-based config (`.env` files)
- Database migrations via Knex.js

#### 1.2 Authentication
- Teacher/educator accounts (email + password)
- Session-based auth (express-session + connect-sqlite3)
- Registration, login, logout, password reset
- Role: `teacher` (default), `admin` (future)
- JWT option for API-only clients (future mobile app)

#### 1.3 Quiz Session Persistence
- API endpoints to save quiz results (score, timing, per-question history)
- Link results to authenticated teacher's account
- Student names stored per-session (no student accounts — students are minors)
- GET endpoints for teacher to review past quiz sessions

#### 1.4 Frontend Integration
- `js/api.js` — API client module (fetch wrapper with auth headers)
- Feature detection: if server is available, sync results; otherwise run offline
- Login screen added to SPA (new screen, same pattern as setup/quiz/results)
- Results screen gains "Save Results" button when logged in

### Phase 2: Quiz Customization & Management

#### 2.1 Custom Quiz Builder (Backend)
- Teachers can create named quiz templates (saved to DB)
- Select question types, quantities, and ordering
- Share quiz templates via link or code
- API: CRUD for quiz templates

#### 2.2 Quiz Generation Engine
- Server-side question generation (move generators to shared code)
- Seed-based random generation for reproducible quizzes
- Print-friendly quiz export (HTML-to-PDF)

#### 2.3 Class/Student Management
- Teachers can create "classes" (groups of student names)
- Assign quizzes to classes
- Track individual student progress over time
- Dashboard: per-student trend charts

### Phase 3: Analytics & Reporting

#### 3.1 Teacher Dashboard
- Aggregate statistics across quiz sessions
- Per-question-type performance breakdown
- Time-series charts (improvement over time)
- Export to CSV/PDF for IEP documentation

#### 3.2 SOL Standards Alignment
- Map question types to specific VA SOL standard codes
- Generate standards-aligned progress reports
- Flag areas where students consistently struggle

### Phase 4: Advanced Features (Future)

- Multi-grade support (expand beyond 3rd grade)
- New question types (fractions, measurement, data analysis)
- Accessibility: screen reader support, high-contrast mode, keyboard nav
- Offline-first PWA with service worker caching
- Student-facing mode with simplified UI (no setup screen)
- Admin dashboard for managing teacher accounts

## Backend Architecture Plan

```
server/
├── package.json              # Backend dependencies (express, knex, etc.)
├── .env.example              # Template for environment variables
├── knexfile.js               # Database configuration (SQLite dev, PG prod)
├── src/
│   ├── index.js              # Express app entry point
│   ├── config.js             # Environment-based configuration
│   ├── middleware/
│   │   ├── auth.js           # Session/JWT authentication middleware
│   │   ├── errors.js         # Centralized error handler
│   │   └── validate.js       # Request validation (zod or joi)
│   ├── routes/
│   │   ├── auth.js           # POST /api/auth/register, /login, /logout
│   │   ├── quizzes.js        # CRUD /api/quizzes (templates)
│   │   ├── sessions.js       # POST /api/sessions (save results)
│   │   ├── students.js       # CRUD /api/students
│   │   └── reports.js        # GET /api/reports (analytics)
│   ├── models/
│   │   ├── User.js           # Teacher/admin accounts
│   │   ├── QuizTemplate.js   # Saved quiz configurations
│   │   ├── QuizSession.js    # Completed quiz results
│   │   ├── Student.js        # Student names (linked to teacher)
│   │   └── SessionAnswer.js  # Per-question answer history
│   └── services/
│       ├── quiz.js           # Shared question generation logic
│       └── reports.js        # Analytics aggregation queries
├── migrations/
│   ├── 001_create_users.js
│   ├── 002_create_students.js
│   ├── 003_create_quiz_templates.js
│   ├── 004_create_quiz_sessions.js
│   └── 005_create_session_answers.js
├── seeds/
│   └── dev_seed.js           # Sample data for development
└── tests/
    ├── auth.test.js
    ├── quizzes.test.js
    └── sessions.test.js
```

## Database Schema Plan

```sql
-- Teachers / Admins
CREATE TABLE users (
  id            INTEGER PRIMARY KEY,
  email         TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name          TEXT NOT NULL,
  role          TEXT DEFAULT 'teacher',  -- 'teacher' | 'admin'
  created_at    DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Student names (linked to teacher, no student accounts)
CREATE TABLE students (
  id          INTEGER PRIMARY KEY,
  teacher_id  INTEGER REFERENCES users(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  grade       INTEGER DEFAULT 3,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Saved quiz configurations
CREATE TABLE quiz_templates (
  id            INTEGER PRIMARY KEY,
  teacher_id    INTEGER REFERENCES users(id) ON DELETE CASCADE,
  name          TEXT NOT NULL,
  question_types TEXT NOT NULL,  -- JSON array, e.g. [1,1,2,3,5,7]
  created_at    DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Completed quiz sessions
CREATE TABLE quiz_sessions (
  id              INTEGER PRIMARY KEY,
  teacher_id      INTEGER REFERENCES users(id) ON DELETE CASCADE,
  student_id      INTEGER REFERENCES students(id) ON DELETE SET NULL,
  template_id     INTEGER REFERENCES quiz_templates(id) ON DELETE SET NULL,
  question_types  TEXT NOT NULL,     -- JSON: actual sequence used
  correct_count   INTEGER NOT NULL,
  total_count     INTEGER NOT NULL,
  average_time    REAL,              -- seconds
  completed_at    DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Per-question answer log
CREATE TABLE session_answers (
  id          INTEGER PRIMARY KEY,
  session_id  INTEGER REFERENCES quiz_sessions(id) ON DELETE CASCADE,
  question_index INTEGER NOT NULL,   -- position in quiz
  type_id     INTEGER NOT NULL,      -- question type 1-13
  correct     BOOLEAN NOT NULL,
  time_seconds REAL                  -- time to answer
);
```

## API Endpoints Plan

### Authentication
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Create teacher account |
| POST | `/api/auth/login` | Login, returns session cookie |
| POST | `/api/auth/logout` | Destroy session |
| GET | `/api/auth/me` | Current user info |

### Quiz Templates
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/quizzes` | List teacher's quiz templates |
| POST | `/api/quizzes` | Create new template |
| GET | `/api/quizzes/:id` | Get template details |
| PUT | `/api/quizzes/:id` | Update template |
| DELETE | `/api/quizzes/:id` | Delete template |

### Quiz Sessions (Results)
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/sessions` | Save completed quiz results |
| GET | `/api/sessions` | List past sessions (filterable) |
| GET | `/api/sessions/:id` | Get session details with answers |

### Students
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/students` | List teacher's students |
| POST | `/api/students` | Add student |
| PUT | `/api/students/:id` | Update student name |
| DELETE | `/api/students/:id` | Remove student |

### Reports
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/reports/summary` | Aggregate stats for teacher |
| GET | `/api/reports/student/:id` | Per-student progress |
| GET | `/api/reports/standards` | SOL standards alignment report |

## Frontend Integration Points

When adding backend support, modify these files:

### New file: `js/api.js`
```js
// API client — wraps fetch with auth, base URL, error handling
// Export functions: login(), logout(), saveSession(), getTemplates(), etc.
// Feature: detect if server is reachable, fall back to offline mode
```

### Modify: `js/app.js`
```js
// init() accepts optional { apiClient } parameter
// Add login screen (new section in index.html, new screen ID)
// Results screen: if logged in, show "Save Results" button
// Setup screen: if logged in, show saved templates dropdown
```

### Modify: `js/quiz.js`
```js
// createQuiz() accepts optional { onComplete } callback
// When backend available: onComplete sends results to API
// Quiz state gains optional sessionId for server tracking
```

### Modify: `index.html`
```html
<!-- Add login screen section between header and setup screen -->
<!-- Add student name input to setup screen (optional, shown when logged in) -->
```

## Development Guidelines for Agents

### Do's
- Run `npm test` after any change to `js/questions.js` or `js/config.js`
- Open `test-visual.html` after UI changes to verify all 13 types render
- Keep the frontend working offline — backend is always optional
- Use CSS custom properties for any new colors/spacing
- Follow the existing factory function + pub/sub pattern for state
- Keep answer buttons large and touch-friendly (min 80px tall on mobile)
- Test on both desktop and mobile viewport widths (use Chrome DevTools)

### Don'ts
- Don't add a build step (webpack, Vite, etc.) without explicit approval
- Don't add a frontend framework (React, Vue) — vanilla JS is intentional
- Don't break the 3-answer-choice format (it's part of the VAAP test format)
- Don't change math ranges without checking VA SOL standards alignment
- Don't store student PII beyond first names — these are minors
- Don't add npm runtime dependencies to the frontend — it must work from static files
- Don't put secrets, API keys, or credentials in any committed file

### Testing Checklist (Before Every PR)
1. `npm test` passes (all 3,023+ assertions)
2. `test-visual.html` shows PASS for all 13 types
3. Full quiz flow works: setup → quiz → all 13 questions → results
4. Mobile viewport works (Chrome DevTools → 375px width)
5. "New Quiz" and "Retry Same Quiz" buttons work from results screen
6. Custom quiz mode works (set some types to 0, some to 3+)
7. No console errors in browser DevTools

### Handling Shared Question Logic (Frontend ↔ Backend)

When the backend needs to generate questions (for print quizzes, seed-based generation):

1. Extract `js/questions.js` generator functions into a shared package
2. Use `js/config.js` constants in both frontend and backend
3. Don't duplicate — share via symlink, npm workspace, or git submodule
4. Recommended: create `shared/` directory at project root for common code

```
VESOL/
├── shared/                 # Code shared between frontend and backend
│   ├── questions.js        # Question generators (moved from js/)
│   └── config.js           # Question type definitions (moved from js/)
├── js/                     # Frontend (imports from ../shared/)
├── server/                 # Backend (imports from ../shared/)
```
