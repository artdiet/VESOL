# VESOL - Virginia SOL Adapted Curriculum Test Prep

## Project Overview

Interactive math quiz application for **3rd grade students** preparing for the **Virginia Standards of Learning (SOL)** assessments, specifically the **VAAP** (Virginia Alternate Assessment Program) adapted curriculum track. The app helps educators run practice quizzes covering 13 math concept areas aligned to Virginia state standards.

**Target users:** Special education teachers, instructional aides, and students in Virginia's adapted curriculum program.

## Architecture

### Current: Frontend-Only SPA

The app runs entirely in the browser with zero dependencies. No build step, no bundler, no npm packages required at runtime.

```
VESOL/
├── index.html              # Single entry point (SPA shell, 3 screens)
├── css/
│   └── styles.css          # Design system with CSS custom properties
├── js/
│   ├── app.js              # SPA controller: screen routing, DOM rendering
│   ├── config.js           # Question type definitions, constants, image paths
│   ├── questions.js        # Pure-function generators for all 13 question types
│   └── quiz.js             # State-machine quiz engine with pub/sub
├── pictures/               # PNG assets (shapes, grids, animals, coins, etc.)
├── server/                 # (Planned) Backend API - see agents.md
│   ├── package.json
│   └── src/
├── test-logic.mjs          # Node.js test: validates all generators (3,023 assertions)
├── test-visual.html        # Browser test: renders all 13 types side-by-side
├── archive/                # Legacy monolithic HTML files (reference only)
├── package.json            # Project metadata, npm scripts
├── CLAUDE.md               # This file
└── agents.md               # AI agent guidance for future development
```

### Planned: Full-Stack with Backend

See `agents.md` and `server/` for the backend expansion plan. The frontend is already structured for this:

- `js/config.js` — can be replaced with API-fetched configuration
- `js/quiz.js` — quiz engine's `createQuiz()` can accept an API client for server-side scoring
- `js/app.js` — `init()` can accept injected services (auth, API)
- Screen-based SPA makes adding login/dashboard screens straightforward

## Tech Stack

| Layer | Technology | Notes |
|-------|-----------|-------|
| Frontend | Vanilla JS (ES modules) | No framework, no build step |
| Styling | CSS custom properties | BEM-like naming, responsive |
| Testing | Node.js + browser | `npm test` for logic, `test-visual.html` for rendering |
| Serving | Any static file server | `python3 -m http.server`, VS Code Live Server, nginx |
| Backend (planned) | Node.js + Express | See `server/` directory |
| Database (planned) | SQLite (dev) / PostgreSQL (prod) | Via Knex.js query builder |

## Running the App

### Local Development

```bash
# Option 1: Python built-in server
python3 -m http.server 8080

# Option 2: npm script (same as above)
npm start

# Option 3: VS Code Live Server extension (recommended for dev)
# Right-click index.html → "Open with Live Server"
```

Then open `http://localhost:8080`.

### Running Tests

```bash
# Logic tests (Node.js, no browser needed)
npm test

# Visual tests (open in browser)
# Navigate to http://localhost:8080/test-visual.html
```

## Key Conventions

### Code Style

- **ES modules** everywhere (`import`/`export`, `type: "module"` in package.json)
- **No classes** — factory functions and closures for state management
- **Pure functions** for question generation — each returns a self-contained data object
- **BEM-like CSS** — `.block__element--modifier` naming pattern
- **CSS custom properties** for all colors, spacing, typography — change theme in `:root`

### Question Generator Contract

Every question generator in `js/questions.js` returns:

```js
{
  questionHTML:  string,                          // HTML for the question text
  answers:       [{ value, html }, ...],          // Exactly 3 answer choices
  correctIndex:  0 | 1 | 2,                      // Which answer is correct
  answerType:    'integer' | 'string',            // How to compare answers
  visual:        null | { type, ...data },        // Optional visual display
}
```

Visual types: `emoji`, `images`, `numberLine`, `graph`, `html`

### Adding a New Question Type

1. Add entry to `QUESTION_TYPES` in `js/config.js` (pick next ID, e.g. `14`)
2. Add image paths to `IMAGES` if needed
3. Create `generateType14()` in `js/questions.js`, register it in the `generators` map
4. Add the label/input to `index.html` custom options section
5. Run `npm test` to verify (the test auto-discovers all types from config)

### State Management Pattern

The quiz engine (`js/quiz.js`) uses a **pub/sub state machine**:

```
idle → start(sequence) → active → submitAnswer() → ... → finished
                              ↑                         |
                              └── nextQuestion() ───────┘
```

Subscribers (the UI) receive the full state on every change. This pattern maps cleanly to React/Vue/Svelte if a framework is adopted later, and can be extended with server sync.

## The 13 Question Types

| ID | Name | Answer Type | Visual |
|----|------|-------------|--------|
| 1 | Basic Addition | integer | none |
| 2 | Basic Subtraction | integer | pencil emoji |
| 3 | Skip Counting by 5s | integer | none |
| 4 | Counting Objects | integer | hat emoji |
| 5 | Multiplication by 2 | integer | none |
| 6 | Determining Half | integer | duck images |
| 7 | Number Line Place Value | string | number line + image |
| 8 | Value of Nickels | string | nickel images |
| 9 | Hours on a Digital Clock | string | clock images |
| 10 | Shapes by Number of Sides | string | shape images |
| 11 | Basic Graphs | string | bar graph + animal images |
| 12 | Basic Square Numbers | integer | grid images |
| 13 | Comparing Numbers | string | none |

## Git Workflow

- **`master`** — stable releases
- **`claude/*`** — AI-assisted feature branches (merged via PR)
- Commit messages: imperative mood, explain "why" not "what"
- Always run `npm test` before pushing

## Important Notes

- **No build step required.** The app works by serving static files. ES module `<script type="module">` handles imports natively in all modern browsers.
- **Images are in `pictures/`.** Paths are centralized in `js/config.js:IMAGES`. Never hardcode image paths elsewhere.
- **Old code is in `archive/`.** The monolithic `test2.html` is the original reference. It can be deleted once the new version is fully validated.
- **The app targets children.** UI should remain large, high-contrast, and touch-friendly. Avoid small text, hover-only interactions, or complex navigation.
- **Virginia SOL alignment.** Question types map to specific SOL standards. Don't change the math concepts without checking alignment with the VA DOE framework.
