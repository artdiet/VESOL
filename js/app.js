/**
 * VESOL Test Prep - Main Application
 *
 * SPA controller that manages screens, renders quiz UI, and handles user interaction.
 * Works fully standalone (offline). When a backend server is available, adds login,
 * session saving, and history features.
 */

import { QUESTION_TYPES, ALL_TYPE_IDS, QUIZ_MODES, IMAGES } from './config.js';
import { createQuiz } from './quiz.js';
import * as api from './api.js';

/* ---- DOM References ---- */
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

/* ---- Application State ---- */
let quiz = null;
let answerLocked = false;
let studentName = '';

/* ---- Screen Management ---- */
function showScreen(screenId) {
  $$('.screen').forEach(el => el.classList.remove('screen--active'));
  const target = $(`#${screenId}`);
  if (target) target.classList.add('screen--active');
}

function updateAuthBar() {
  const bar = $('#auth-bar');
  const status = $('#auth-status');
  const user = api.getUser();

  if (!api.isOnline()) {
    bar.classList.add('hidden');
    return;
  }

  bar.classList.remove('hidden');

  if (user) {
    status.innerHTML = `
      <span class="auth-bar__user">${escapeHtml(user.name)}</span>
      &middot;
      <button class="auth-bar__link" id="btn-logout">Sign Out</button>
    `;
    $('#btn-logout').addEventListener('click', handleLogout);
    $('#student-name-field')?.classList.remove('hidden');
    $('#btn-view-history')?.classList.remove('hidden');
  } else {
    status.innerHTML = `
      <span class="auth-bar__mode">Offline Mode</span>
      &middot;
      <button class="auth-bar__link" id="btn-show-login">Sign In</button>
    `;
    $('#btn-show-login').addEventListener('click', () => showScreen('login-screen'));
    $('#student-name-field')?.classList.add('hidden');
    $('#btn-view-history')?.classList.add('hidden');
  }
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/* ============================================
   LOGIN SCREEN
   ============================================ */

function initLoginScreen() {
  const tabs = $$('.login-tab');
  const loginForm = $('#login-form');
  const registerForm = $('#register-form');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('login-tab--active'));
      tab.classList.add('login-tab--active');

      if (tab.dataset.tab === 'login') {
        loginForm.classList.remove('hidden');
        registerForm.classList.add('hidden');
      } else {
        loginForm.classList.add('hidden');
        registerForm.classList.remove('hidden');
      }
    });
  });

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errorEl = $('#login-error');
    errorEl.classList.add('hidden');

    const email = $('#login-email').value.trim();
    const password = $('#login-password').value;

    try {
      await api.login(email, password);
      updateAuthBar();
      showScreen('setup-screen');
    } catch (err) {
      errorEl.textContent = err.message || 'Login failed';
      errorEl.classList.remove('hidden');
    }
  });

  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errorEl = $('#register-error');
    errorEl.classList.add('hidden');

    const name = $('#register-name').value.trim();
    const email = $('#register-email').value.trim();
    const password = $('#register-password').value;

    try {
      await api.register(email, password, name);
      updateAuthBar();
      showScreen('setup-screen');
    } catch (err) {
      errorEl.textContent = err.message || 'Registration failed';
      errorEl.classList.remove('hidden');
    }
  });

  $('#btn-skip-login').addEventListener('click', () => {
    showScreen('setup-screen');
  });
}

async function handleLogout() {
  try {
    await api.logout();
  } catch {
    // Continue regardless
  }
  updateAuthBar();
  showScreen('setup-screen');
}

/* ============================================
   SETUP SCREEN
   ============================================ */

function initSetupScreen() {
  const radios = $$('input[name="quiz-type"]');
  const customPanel = $('#custom-options');
  const form = $('#setup-form');

  radios.forEach(radio => {
    radio.addEventListener('change', () => {
      $$('.radio-card').forEach(card => card.classList.remove('radio-card--selected'));
      radio.closest('.radio-card')?.classList.add('radio-card--selected');

      const isCustom = radio.value === QUIZ_MODES.CUSTOM && radio.checked;
      customPanel.classList.toggle('custom-options--visible', isCustom);
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    const mode = formData.get('quiz-type');
    let sequence;

    if (mode === QUIZ_MODES.CUSTOM) {
      sequence = [];
      for (let i = 1; i <= 13; i++) {
        const count = parseInt(formData.get(`type-${i}`), 10) || 0;
        for (let j = 0; j < count; j++) sequence.push(i);
      }
      if (sequence.length === 0) {
        alert('Please select at least one question type for your custom quiz.');
        return;
      }
    } else if (mode === QUIZ_MODES.RANDOM) {
      sequence = shuffleArray([...ALL_TYPE_IDS]);
    } else {
      sequence = [...ALL_TYPE_IDS];
    }

    studentName = $('#student-name')?.value.trim() || '';
    startQuiz(sequence);
  });
}

function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/* ============================================
   QUIZ SCREEN
   ============================================ */

function startQuiz(sequence) {
  quiz = createQuiz();
  quiz.subscribe(renderQuiz);
  quiz.start(sequence);
  showScreen('quiz-screen');
}

function renderQuiz(state) {
  if (state.status === 'finished') {
    renderResults();
    return;
  }

  if (!state.currentQuestion) return;

  const q = state.currentQuestion;
  const progress = quiz.getProgress();

  const progressFill = $('#progress-fill');
  const progressText = $('#progress-text');
  progressFill.style.width = `${progress.percent}%`;
  progressText.textContent = `${progress.current} / ${progress.total}`;

  const badge = $('#question-badge');
  const typeMeta = QUESTION_TYPES[q.typeId];
  badge.textContent = typeMeta ? typeMeta.shortName : `Type ${q.typeId}`;

  renderVisual(q.visual);

  $('#question-text').innerHTML = q.questionHTML;

  answerLocked = false;
  const answersContainer = $('#answers-container');
  answersContainer.innerHTML = '';

  q.answers.forEach((ans, idx) => {
    const btn = document.createElement('button');
    btn.className = 'answer-btn';
    btn.innerHTML = ans.html;
    btn.dataset.index = idx;

    if (q.answerType === 'string' && !ans.html.includes('<')) {
      btn.classList.add('answer-btn--text');
    }

    const labels = ['A', 'B', 'C'];
    const labelSpan = document.createElement('span');
    labelSpan.className = 'answer-btn__label';
    labelSpan.textContent = labels[idx];
    btn.appendChild(labelSpan);

    btn.addEventListener('click', () => handleAnswerClick(idx));
    answersContainer.appendChild(btn);
  });

  const feedback = $('#feedback');
  feedback.className = 'feedback';
  feedback.textContent = '';
}

function renderVisual(visual) {
  const box = $('#visual-box');
  box.className = 'visual-box';
  box.innerHTML = '';

  if (!visual) return;

  switch (visual.type) {
    case 'emoji': {
      box.classList.add('visual-box--visible');
      visual.rows.forEach(row => {
        const div = document.createElement('div');
        div.className = 'visual-box__emoji-row';
        div.textContent = row.join(' ');
        box.appendChild(div);
      });
      break;
    }

    case 'images': {
      box.classList.add('visual-box--visible');
      visual.rows.forEach(row => {
        const div = document.createElement('div');
        div.style.display = 'flex';
        div.style.justifyContent = 'center';
        div.style.flexWrap = 'wrap';
        div.style.gap = '4px';
        row.forEach(src => {
          const img = document.createElement('img');
          img.src = src;
          img.alt = '';
          div.appendChild(img);
        });
        box.appendChild(div);
      });
      break;
    }

    case 'numberLine': {
      box.classList.add('visual-box--visible', 'visual-box--number-line');
      const lineImg = document.createElement('img');
      lineImg.src = IMAGES.numberLine;
      lineImg.alt = 'Number line';
      box.appendChild(lineImg);

      const numbersDiv = document.createElement('div');
      numbersDiv.className = 'number-boxes';
      for (let i = 1; i <= 10; i++) {
        const span = document.createElement('span');
        span.textContent = i;
        span.className = visual.circled.includes(i)
          ? 'number-box number-box--circled'
          : 'number-box';
        numbersDiv.appendChild(span);
      }
      box.appendChild(numbersDiv);
      break;
    }

    case 'graph': {
      box.classList.add('visual-box--visible', 'visual-box--graph');

      const graphImg = document.createElement('img');
      graphImg.src = IMAGES.blankGraph;
      graphImg.alt = 'Bar Graph';
      box.appendChild(graphImg);

      const dogsX = 30;
      const catsX = 60;
      const baseBottom = 16;
      const rowStep = 10.5;

      for (let i = 0; i < visual.dogs; i++) {
        addGraphItem(box, IMAGES.dog, dogsX, baseBottom + i * rowStep);
      }
      for (let i = 0; i < visual.cats; i++) {
        addGraphItem(box, IMAGES.cat, catsX, baseBottom + i * rowStep);
      }
      break;
    }

    case 'html': {
      box.classList.add('visual-box--visible');
      box.style.flexDirection = 'column';
      box.innerHTML = visual.content;
      break;
    }
  }
}

function addGraphItem(container, src, xPercent, bottomPercent) {
  const img = document.createElement('img');
  img.src = src;
  img.alt = '';
  img.className = 'graph-item';
  img.style.position = 'absolute';
  img.style.left = xPercent + '%';
  img.style.bottom = bottomPercent + '%';
  img.style.height = '9%';
  img.style.width = 'auto';
  img.style.transform = 'translateX(-50%)';
  img.style.margin = '0';
  container.appendChild(img);
}

function handleAnswerClick(selectedIndex) {
  if (answerLocked) return;
  answerLocked = true;

  const result = quiz.submitAnswer(selectedIndex);
  if (!result) return;

  const buttons = $$('.answer-btn');
  buttons.forEach((btn, idx) => {
    btn.classList.add('answer-btn--disabled');
    if (idx === result.correctIndex) {
      btn.classList.add('answer-btn--correct');
    }
    if (idx === selectedIndex && !result.isCorrect) {
      btn.classList.add('answer-btn--incorrect');
    }
  });

  const feedback = $('#feedback');
  if (result.isCorrect) {
    feedback.className = 'feedback feedback--visible feedback--correct';
    feedback.textContent = 'Correct!';
  } else {
    feedback.className = 'feedback feedback--visible feedback--incorrect';
    feedback.textContent = 'Incorrect';
  }
}

/* ============================================
   RESULTS SCREEN
   ============================================ */

async function renderResults() {
  showScreen('results-screen');
  const results = quiz.getResults();

  $('#result-correct').textContent = results.correct;
  $('#result-incorrect').textContent = results.incorrect;
  $('#result-percentage').textContent = `${results.percentage}%`;
  $('#result-avg-time').textContent = `${results.averageTime.toFixed(1)}s`;

  const breakdown = $('#results-breakdown');
  breakdown.innerHTML = '';
  for (const [typeId, data] of Object.entries(results.byCategory)) {
    const row = document.createElement('div');
    row.className = 'results-details__row';
    row.innerHTML = `
      <span class="results-details__label">${data.name}</span>
      <span class="results-details__value">${data.correct}/${data.total}</span>
    `;
    breakdown.appendChild(row);
  }

  // Auto-save to backend if logged in
  const saveStatus = $('#save-status');
  if (api.isOnline() && api.getUser()) {
    saveStatus.classList.remove('hidden');
    saveStatus.className = 'save-status save-status--saving';
    saveStatus.textContent = 'Saving results...';

    try {
      const state = quiz.getState();
      await api.saveSession({
        studentName,
        questionTypes: state.questionSequence,
        correctCount: results.correct,
        totalCount: results.total,
        averageTime: results.averageTime,
        answers: results.history.map((h, i) => ({
          questionIndex: i,
          typeId: h.typeId,
          correct: h.correct,
          timeSeconds: h.time > 0 ? h.time : null,
        })),
      });
      saveStatus.className = 'save-status save-status--saved';
      saveStatus.textContent = 'Results saved';
    } catch (err) {
      saveStatus.className = 'save-status save-status--error';
      saveStatus.textContent = 'Could not save: ' + err.message;
    }
  } else {
    saveStatus.classList.add('hidden');
  }
}

async function loadHistory() {
  const panel = $('#history-panel');
  const list = $('#history-list');

  if (!api.isOnline() || !api.getUser()) {
    panel.classList.add('hidden');
    return;
  }

  panel.classList.remove('hidden');
  list.innerHTML = '<div style="text-align:center;color:var(--color-text-muted)">Loading...</div>';

  try {
    const sessions = await api.listSessions({ limit: 10 });
    if (sessions.length === 0) {
      list.innerHTML = '<div style="text-align:center;color:var(--color-text-muted)">No past sessions yet</div>';
      return;
    }

    list.innerHTML = '';
    for (const s of sessions) {
      const row = document.createElement('div');
      row.className = 'history-row';
      const date = new Date(s.completed_at + 'Z').toLocaleDateString();
      row.innerHTML = `
        <span class="history-row__student">${escapeHtml(s.student_name || 'Anonymous')}</span>
        <span class="history-row__score">${s.correct_count}/${s.total_count} (${s.percentage}%)</span>
        <span class="history-row__date">${date}</span>
      `;
      list.appendChild(row);
    }
  } catch {
    list.innerHTML = '<div style="text-align:center;color:var(--color-error)">Could not load history</div>';
  }
}

function initResultsScreen() {
  $('#btn-retry').addEventListener('click', () => {
    showScreen('setup-screen');
  });

  $('#btn-retry-same').addEventListener('click', () => {
    if (quiz) {
      const state = quiz.getState();
      startQuiz([...state.questionSequence]);
    }
  });

  $('#btn-view-history')?.addEventListener('click', () => {
    loadHistory();
  });
}

/* ============================================
   INITIALIZATION
   ============================================ */

export async function init() {
  initLoginScreen();
  initSetupScreen();
  initResultsScreen();

  // Check if backend is available
  const online = await api.checkServer();

  if (online) {
    const user = await api.restoreSession();
    updateAuthBar();

    if (user) {
      showScreen('setup-screen');
    } else {
      showScreen('login-screen');
    }
  } else {
    // No server — go straight to quiz setup (standalone mode)
    updateAuthBar();
    showScreen('setup-screen');
  }
}
