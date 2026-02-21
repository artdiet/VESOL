/**
 * VESOL Test Prep - Logic Tests
 *
 * Runs in Node.js to validate all question generators produce valid output.
 * Usage: node test-logic.mjs
 *
 * Note: Since generators reference image paths (not actual DOM), this tests
 * the data structure integrity, not visual rendering.
 */

import { QUESTION_TYPES, ALL_TYPE_IDS, CENTS_WORDS, NUMBER_WORDS } from './js/config.js';
import { generateQuestion } from './js/questions.js';

let passed = 0;
let failed = 0;

function assert(condition, msg) {
  if (!condition) {
    console.error(`  FAIL: ${msg}`);
    failed++;
  } else {
    passed++;
  }
}

function testQuestionType(typeId, iterations = 20) {
  const meta = QUESTION_TYPES[typeId];
  console.log(`\nType ${typeId}: ${meta.name}`);

  for (let i = 0; i < iterations; i++) {
    try {
      const q = generateQuestion(typeId);

      assert(typeof q.questionHTML === 'string' && q.questionHTML.length > 0,
        `[iter ${i}] questionHTML should be non-empty string`);

      assert(Array.isArray(q.answers) && q.answers.length === 3,
        `[iter ${i}] should have exactly 3 answers`);

      assert(typeof q.correctIndex === 'number' && q.correctIndex >= 0 && q.correctIndex <= 2,
        `[iter ${i}] correctIndex should be 0, 1, or 2 (got ${q.correctIndex})`);

      assert(['integer', 'string'].includes(q.answerType),
        `[iter ${i}] answerType should be integer or string (got ${q.answerType})`);

      // All answers should have value and html
      for (let j = 0; j < q.answers.length; j++) {
        assert(q.answers[j].value !== undefined && q.answers[j].value !== null,
          `[iter ${i}] answer[${j}].value should not be undefined/null`);
        assert(typeof q.answers[j].html === 'string',
          `[iter ${i}] answer[${j}].html should be a string`);
      }

      // Answers should be unique (by value)
      const vals = q.answers.map(a => String(a.value));
      const uniqueVals = new Set(vals);
      assert(uniqueVals.size === 3,
        `[iter ${i}] answers should be unique, got: ${vals.join(', ')}`);

      // Visual validation
      if (q.visual) {
        assert(['emoji', 'images', 'numberLine', 'graph', 'html'].includes(q.visual.type),
          `[iter ${i}] visual.type should be a known type (got ${q.visual.type})`);
      }

    } catch (e) {
      console.error(`  FAIL [iter ${i}]: threw error: ${e.message}`);
      failed++;
    }
  }
}

// Run tests for all types
console.log('=== VESOL Question Generator Tests ===');
console.log(`Testing ${ALL_TYPE_IDS.length} question types, 20 iterations each\n`);

for (const typeId of ALL_TYPE_IDS) {
  testQuestionType(typeId);
}

// Config tests
console.log('\n\nConfig Validation:');
assert(ALL_TYPE_IDS.length === 13, 'Should have 13 question types');
assert(Object.keys(CENTS_WORDS).length === 7, 'Should have 7 cents words');
assert(NUMBER_WORDS.length === 13, 'Should have 13 number words (including empty at index 0)');

// Summary
console.log(`\n${'='.repeat(40)}`);
console.log(`Results: ${passed} passed, ${failed} failed`);
console.log(`${'='.repeat(40)}`);

process.exit(failed > 0 ? 1 : 0);
