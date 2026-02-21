/**
 * VESOL Test Prep - Quiz Engine
 *
 * Manages quiz state, timing, scoring, and results.
 * Designed as a standalone state machine that could later sync with a backend API.
 */

import { QUESTION_TYPES, FEEDBACK_DELAY_MS } from './config.js';
import { generateQuestion } from './questions.js';

/**
 * @typedef {Object} QuizState
 * @property {'idle'|'active'|'finished'} status
 * @property {number[]} questionSequence - ordered list of question type IDs
 * @property {number} currentIndex - index into questionSequence
 * @property {Object|null} currentQuestion - generated question data
 * @property {number} correctCount
 * @property {number} incorrectCount
 * @property {number[]} timesPerQuestion - seconds per question (0 if wrong)
 * @property {Array<{typeId:number,correct:boolean,time:number}>} history
 * @property {number|null} questionStartTime - ms timestamp
 */

export function createQuiz() {
  /** @type {QuizState} */
  const state = {
    status: 'idle',
    questionSequence: [],
    currentIndex: 0,
    currentQuestion: null,
    correctCount: 0,
    incorrectCount: 0,
    timesPerQuestion: [],
    history: [],
    questionStartTime: null,
  };

  const listeners = new Set();

  function emit() {
    for (const fn of listeners) fn(state);
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function start(questionSequence) {
    state.status = 'active';
    state.questionSequence = [...questionSequence];
    state.currentIndex = 0;
    state.currentQuestion = null;
    state.correctCount = 0;
    state.incorrectCount = 0;
    state.timesPerQuestion = [];
    state.history = [];
    state.questionStartTime = null;
    nextQuestion();
  }

  function nextQuestion() {
    if (state.currentIndex >= state.questionSequence.length) {
      state.status = 'finished';
      state.currentQuestion = null;
      emit();
      return;
    }

    const typeId = state.questionSequence[state.currentIndex];
    state.currentQuestion = generateQuestion(typeId);
    state.currentQuestion.typeId = typeId;
    state.questionStartTime = Date.now();
    emit();
  }

  function submitAnswer(selectedIndex) {
    if (state.status !== 'active' || !state.currentQuestion) return null;

    const elapsed = (Date.now() - state.questionStartTime) / 1000;
    const isCorrect = selectedIndex === state.currentQuestion.correctIndex;
    const typeId = state.currentQuestion.typeId;

    if (isCorrect) {
      state.correctCount++;
      state.timesPerQuestion.push(elapsed);
    } else {
      state.incorrectCount++;
      state.timesPerQuestion.push(0);
    }

    state.history.push({ typeId, correct: isCorrect, time: elapsed });

    const result = {
      isCorrect,
      correctIndex: state.currentQuestion.correctIndex,
      elapsed,
    };

    // Emit immediately so UI can show feedback
    emit();

    // Advance after delay
    setTimeout(() => {
      state.currentIndex++;
      nextQuestion();
    }, FEEDBACK_DELAY_MS);

    return result;
  }

  function getProgress() {
    return {
      current: state.currentIndex + 1,
      total: state.questionSequence.length,
      percent: state.questionSequence.length > 0
        ? ((state.currentIndex) / state.questionSequence.length) * 100
        : 0,
    };
  }

  function getResults() {
    const total = state.questionSequence.length;
    const answeredTimes = state.timesPerQuestion.filter(t => t > 0);
    const avgTime = answeredTimes.length > 0
      ? answeredTimes.reduce((a, b) => a + b, 0) / answeredTimes.length
      : 0;

    // Build per-category breakdown
    const byCategory = {};
    for (const entry of state.history) {
      if (!byCategory[entry.typeId]) {
        byCategory[entry.typeId] = {
          name: QUESTION_TYPES[entry.typeId]?.name || `Type ${entry.typeId}`,
          correct: 0,
          total: 0,
        };
      }
      byCategory[entry.typeId].total++;
      if (entry.correct) byCategory[entry.typeId].correct++;
    }

    return {
      total,
      correct: state.correctCount,
      incorrect: state.incorrectCount,
      averageTime: avgTime,
      percentage: total > 0 ? Math.round((state.correctCount / total) * 100) : 0,
      byCategory,
      history: [...state.history],
    };
  }

  function getState() {
    return state;
  }

  return {
    subscribe,
    start,
    submitAnswer,
    getProgress,
    getResults,
    getState,
  };
}
