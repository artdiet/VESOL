/**
 * VESOL Test Prep - Main Application
 *
 * SPA controller that manages screens, renders quiz UI, and handles user interaction.
 * Uses hash-based routing so it works as a static file (no server needed).
 *
 * Future: the app.init() could accept an API client for backend integration.
 */

import { QUESTION_TYPES, ALL_TYPE_IDS, QUIZ_MODES, IMAGES } from './config.js';
import { createQuiz } from './quiz.js';

/* ---- DOM References ---- */
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

/* ---- Application State ---- */
let quiz = null;
let answerLocked = false;   // prevent double-clicks during feedback

/* ---- Screen Management ---- */
function showScreen(screenId) {
  $$('.screen').forEach(el => el.classList.remove('screen--active'));
  const target = $(`#${screenId}`);
  if (target) target.classList.add('screen--active');
}

/* ============================================
   SETUP SCREEN
   ============================================ */

function initSetupScreen() {
  const radios = $$('input[name="quiz-type"]');
  const customPanel = $('#custom-options');
  const form = $('#setup-form');

  // Toggle custom options visibility and highlight selected radio card
  radios.forEach(radio => {
    radio.addEventListener('change', () => {
      // Update radio card visual selection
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

  // Progress bar
  const progressFill = $('#progress-fill');
  const progressText = $('#progress-text');
  progressFill.style.width = `${progress.percent}%`;
  progressText.textContent = `${progress.current} / ${progress.total}`;

  // Question badge
  const badge = $('#question-badge');
  const typeMeta = QUESTION_TYPES[q.typeId];
  badge.textContent = typeMeta ? typeMeta.shortName : `Type ${q.typeId}`;

  // Visual box
  renderVisual(q.visual);

  // Question text
  $('#question-text').innerHTML = q.questionHTML;

  // Answers
  answerLocked = false;
  const answersContainer = $('#answers-container');
  answersContainer.innerHTML = '';

  q.answers.forEach((ans, idx) => {
    const btn = document.createElement('button');
    btn.className = 'answer-btn';
    btn.innerHTML = ans.html;
    btn.dataset.index = idx;

    // Use text style for string answers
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

  // Reset feedback
  const feedback = $('#feedback');
  feedback.className = 'feedback';
  feedback.textContent = '';
}

function renderVisual(visual) {
  const box = $('#visual-box');

  // Reset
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

      // Percentage-based positioning calibrated to blankGraph.png layout
      // Dogs column center ~33%, Cats column center ~63% from left
      // Row 1 bottom ~18% from bottom, each row ~11% of height
      const dogsX = 30;   // % from left
      const catsX = 60;   // % from left
      const baseBottom = 16;  // % from bottom (row 1 icon base)
      const rowStep = 10.5;   // % per row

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
  img.style.transform = 'translateX(-50%)';  // center on column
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

function renderResults() {
  showScreen('results-screen');
  const results = quiz.getResults();

  $('#result-correct').textContent = results.correct;
  $('#result-incorrect').textContent = results.incorrect;
  $('#result-percentage').textContent = `${results.percentage}%`;
  $('#result-avg-time').textContent = `${results.averageTime.toFixed(1)}s`;

  // Category breakdown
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
}

/* ============================================
   INITIALIZATION
   ============================================ */

export function init() {
  initSetupScreen();
  initResultsScreen();
  showScreen('setup-screen');
}
