/**
 * VESOL Test Prep - Question Generators
 *
 * Each generator returns a question object:
 * {
 *   questionHTML:  string   - the question text/HTML to display
 *   answers:       Array<{ value: string|number, html: string }>  - 3 answer choices
 *   correctIndex:  number   - 0-based index of correct answer
 *   answerType:    'integer' | 'string'
 *   visual:        object|null  - optional visual display data
 * }
 *
 * Visual types:
 *   { type: 'emoji',      rows: string[][] }
 *   { type: 'images',     rows: string[][] }     (arrays of image paths)
 *   { type: 'numberLine', circled: number[] }
 *   { type: 'graph',      dogs: number, cats: number }
 *   { type: 'html',       content: string }       (raw HTML for complex visuals)
 */

import { IMAGES, NUMBER_WORDS, CENTS_WORDS } from './config.js';

/* ---- Helpers ---- */

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function uniqueDistractors(correct, generator, count = 2) {
  const set = new Set([typeof correct === 'number' ? correct : correct.toString()]);
  const results = [];
  let safety = 0;
  while (results.length < count && safety < 100) {
    const val = generator();
    const key = typeof val === 'number' ? val : val.toString();
    if (!set.has(key)) {
      set.add(key);
      results.push(val);
    }
    safety++;
  }
  return results;
}

function buildAnswers(correct, incorrects, answerType) {
  const all = [
    { value: correct, html: String(correct), isCorrect: true },
    ...incorrects.map(v => ({ value: v, html: String(v), isCorrect: false })),
  ];
  const shuffled = shuffle(all);
  const correctIndex = shuffled.findIndex(a => a.isCorrect);
  return {
    answers: shuffled.map(a => ({ value: a.value, html: a.html })),
    correctIndex,
    answerType,
  };
}

/* ---- Question Type 1: Basic Addition ---- */
function generateType1() {
  const a = randInt(1, 10);
  const b = randInt(1, 10);
  const answer = a + b;
  const distractors = uniqueDistractors(answer, () => randInt(2, 20));
  const { answers, correctIndex, answerType } = buildAnswers(answer, distractors, 'integer');

  return {
    questionHTML: `${a} + ${b} = ?`,
    answers,
    correctIndex,
    answerType,
    visual: null,
  };
}

/* ---- Question Type 2: Basic Subtraction ---- */
function generateType2() {
  const a = randInt(2, 10);
  const b = randInt(1, a);
  const answer = a - b;

  const pencils = [];
  const row1 = [];
  const row2 = [];
  for (let i = 0; i < a; i++) {
    if (i < 5) row1.push('\u270F\uFE0F');
    else row2.push('\u270F\uFE0F');
  }
  const rows = row2.length > 0 ? [row2, row1] : [row1];

  const wordProblem = a === 1
    ? `Sam has ${a} pencil. He gives ${b} pencil${b === 1 ? '' : 's'} to Hannah. How many pencils does Sam have left?`
    : `Sam has ${a} pencils. He gives ${b} pencil${b === 1 ? '' : 's'} to Hannah. How many pencils does Sam have left?`;

  const distractors = uniqueDistractors(answer, () => randInt(0, 10));
  const { answers, correctIndex, answerType } = buildAnswers(answer, distractors, 'integer');

  return {
    questionHTML: `${wordProblem}<br>${a} &minus; ${b} = ?`,
    answers,
    correctIndex,
    answerType,
    visual: { type: 'emoji', rows },
  };
}

/* ---- Question Type 3: Skip Counting by 5s ---- */
function generateType3() {
  const sequence = [5, 10, 15, 20];
  const blankIndex = randInt(0, 3);
  const answer = sequence[blankIndex];

  const display = sequence.map((n, i) => i === blankIndex ? '___' : String(n)).join(', ');

  const distractors = uniqueDistractors(answer, () => (randInt(1, 4)) * 5);
  const { answers, correctIndex, answerType } = buildAnswers(answer, distractors, 'integer');

  return {
    questionHTML: `${display}<br>What number is missing?`,
    answers,
    correctIndex,
    answerType,
    visual: null,
  };
}

/* ---- Question Type 4: Counting Objects ---- */
function generateType4() {
  const count = randInt(2, 10);

  const row1 = [];
  const row2 = [];
  for (let i = 0; i < count; i++) {
    if (i < 5) row1.push('\uD83E\uDDE2');  // cap emoji
    else row2.push('\uD83E\uDDE2');
  }
  const rows = row2.length > 0 ? [row2, row1] : [row1];

  const distractors = uniqueDistractors(count, () => randInt(1, 10));
  const { answers, correctIndex, answerType } = buildAnswers(count, distractors, 'integer');

  return {
    questionHTML: 'How many hats are there?',
    answers,
    correctIndex,
    answerType,
    visual: { type: 'emoji', rows },
  };
}

/* ---- Question Type 5: Multiplication by 2 ---- */
function generateType5() {
  const a = randInt(1, 6);
  const answer = a * 2;

  const distractors = uniqueDistractors(answer, () => randInt(1, 14));
  const { answers, correctIndex, answerType } = buildAnswers(answer, distractors, 'integer');

  return {
    questionHTML: `${a} &times; 2 = ?`,
    answers,
    correctIndex,
    answerType,
    visual: null,
  };
}

/* ---- Question Type 6: Determining Half ---- */
function generateType6() {
  const total = randInt(1, 6) * 2;
  const answer = total / 2;

  const topRow = [];
  const bottomRow = [];
  for (let i = 0; i < total / 2; i++) {
    topRow.push(IMAGES.whiteDuck);
    bottomRow.push(IMAGES.darkDuck);
  }

  const distractors = uniqueDistractors(answer, () => randInt(1, 10));
  const { answers, correctIndex, answerType } = buildAnswers(answer, distractors, 'integer');

  return {
    questionHTML: 'Half the ducks are white.<br>How many ducks are white?',
    answers,
    correctIndex,
    answerType,
    visual: { type: 'images', rows: [topRow, bottomRow] },
  };
}

/* ---- Question Type 7: Number Line Place Value ---- */
function generateType7() {
  const num = randInt(2, 9);
  let correctStr;
  if (num < 5) correctStr = '1';
  else if (num > 6) correctStr = '10';
  else correctStr = 'same';

  const circled = [1, num, 10];
  const answers = [
    { value: '1', html: '1' },
    { value: '10', html: '10' },
    { value: 'same', html: 'Same' },
  ];
  const correctIndex = answers.findIndex(a => a.value === correctStr);

  return {
    questionHTML: `Is <strong>${num}</strong> closer to 1, 10, or the same distance from both?`,
    answers,
    correctIndex,
    answerType: 'string',
    visual: { type: 'numberLine', circled },
  };
}

/* ---- Question Type 8: Value of Nickels ---- */
function generateType8() {
  const count = randInt(1, 5);
  const totalValue = count * 5;
  const correctStr = CENTS_WORDS[totalValue];

  const nickelImages = Array(count).fill(IMAGES.nickel);

  const questionText = count === 1
    ? 'How much is one nickel?'
    : `How much are ${NUMBER_WORDS[count]} nickels altogether?`;

  const possibleValues = [5, 10, 15, 20, 25, 30, 35];
  const distractors = uniqueDistractors(
    totalValue,
    () => possibleValues[randInt(0, possibleValues.length - 1)]
  );

  const all = shuffle([
    { value: correctStr, html: correctStr, isCorrect: true },
    ...distractors.map(v => ({ value: CENTS_WORDS[v], html: CENTS_WORDS[v], isCorrect: false })),
  ]);
  const correctIndex = all.findIndex(a => a.isCorrect);

  return {
    questionHTML: questionText,
    answers: all.map(a => ({ value: a.value, html: a.html })),
    correctIndex,
    answerType: 'string',
    visual: { type: 'images', rows: [nickelImages] },
  };
}

/* ---- Question Type 9: Hours on a Digital Clock ---- */
function generateType9() {
  const hour = randInt(1, 12);
  const correctStr = `${hour}:00`;

  const distractors = uniqueDistractors(hour, () => randInt(1, 12));

  const allChoices = shuffle([
    { value: correctStr, hour, isCorrect: true },
    ...distractors.map(h => ({ value: `${h}:00`, hour: h, isCorrect: false })),
  ]);
  const correctIndex = allChoices.findIndex(a => a.isCorrect);

  const answers = allChoices.map(c => ({
    value: c.value,
    html: `<div class="clock-display"><img src="${IMAGES.clock}" alt="Clock"><div class="clock-display__time">${c.value}</div></div>`,
  }));

  const hourWord = NUMBER_WORDS[hour];

  return {
    questionHTML: `Recess starts at ${hourWord} o'clock.<br>Which clock shows ${hourWord} o'clock?`,
    answers,
    correctIndex,
    answerType: 'string',
    visual: null,
  };
}

/* ---- Question Type 10: Shapes by Number of Sides ---- */
function generateType10() {
  const shapes = [
    { name: 'circle',    sides: 'zero',  img: IMAGES.shapecircle },
    { name: 'square',    sides: 'four',  img: IMAGES.shapeSquare },
    { name: 'triangle',  sides: 'three', img: IMAGES.shapeTriangle },
    { name: 'rectangle', sides: 'four',  img: IMAGES.shapeRectangle },
  ];

  const shape = shapes[randInt(0, shapes.length - 1)];

  // Build distractors avoiding square/rectangle duplication
  const fourSided = ['square', 'rectangle'];
  const available = shapes.filter(s => {
    if (s.name === shape.name) return false;
    if (fourSided.includes(shape.name) && fourSided.includes(s.name)) return false;
    return true;
  });
  const shuffledAvail = shuffle(available);
  const distractorShapes = shuffledAvail.slice(0, 2);

  const all = shuffle([
    { value: shape.name, html: shape.name, isCorrect: true },
    ...distractorShapes.map(s => ({ value: s.name, html: s.name, isCorrect: false })),
  ]);
  const correctIndex = all.findIndex(a => a.isCorrect);

  return {
    questionHTML: `The shape has ${shape.sides} sides. What shape is this?`,
    answers: all.map(a => ({ value: a.value, html: a.html })),
    correctIndex,
    answerType: 'string',
    visual: { type: 'images', rows: [[shape.img]] },
  };
}

/* ---- Question Type 11: Basic Graphs ---- */
function generateType11() {
  const dogs = randInt(1, 6);
  const cats = randInt(1, 6);

  let correctStr;
  if (dogs > cats) correctStr = 'Dogs';
  else if (cats > dogs) correctStr = 'Cats';
  else correctStr = 'Neither';

  const answers = [
    { value: 'Dogs', html: 'Dogs' },
    { value: 'Cats', html: 'Cats' },
    { value: 'Neither', html: 'Neither' },
  ];
  const correctIndex = answers.findIndex(a => a.value === correctStr);

  return {
    questionHTML: 'Which pet do more students have?',
    answers,
    correctIndex,
    answerType: 'string',
    visual: { type: 'graph', dogs, cats },
  };
}

/* ---- Question Type 12: Basic Square Numbers ---- */
function generateType12() {
  const n = randInt(2, 5);
  const answer = n * n;

  const gridImages = {
    2: IMAGES.grid2x2,
    3: IMAGES.grid3x3,
    4: IMAGES.grid4x4,
    5: IMAGES.grid5x5,
  };

  const distractors = uniqueDistractors(answer, () => randInt(Math.max(1, answer - 5), answer + 5));
  const { answers, correctIndex, answerType } = buildAnswers(answer, distractors, 'integer');

  return {
    questionHTML: 'How many unit squares are there in the square?',
    answers,
    correctIndex,
    answerType,
    visual: {
      type: 'html',
      content: `<img src="${IMAGES.squareUnit}" alt="Unit square reference" style="max-height:50px;margin-bottom:8px"><img src="${gridImages[n]}" alt="${n}x${n} grid" style="max-height:160px">`,
    },
  };
}

/* ---- Question Type 13: Comparing Numbers ---- */
function generateType13() {
  const a = randInt(1, 10);
  const b = randInt(1, 10);

  let correctStr;
  if (a < b) correctStr = 'smaller';
  else if (a > b) correctStr = 'larger';
  else correctStr = 'same';

  const answers = [
    { value: 'smaller', html: 'Smaller' },
    { value: 'larger', html: 'Larger' },
    { value: 'same', html: 'Same' },
  ];
  const correctIndex = answers.findIndex(a => a.value === correctStr);

  return {
    questionHTML: `<span style="font-size:1.4em;letter-spacing:0.3em">${a} &nbsp; ${b}</span><br>Is ${a} smaller, larger, or the same as ${b}?`,
    answers,
    correctIndex,
    answerType: 'string',
    visual: null,
  };
}

/* ---- Registry ---- */
const generators = {
  1:  generateType1,
  2:  generateType2,
  3:  generateType3,
  4:  generateType4,
  5:  generateType5,
  6:  generateType6,
  7:  generateType7,
  8:  generateType8,
  9:  generateType9,
  10: generateType10,
  11: generateType11,
  12: generateType12,
  13: generateType13,
};

export function generateQuestion(typeId) {
  const gen = generators[typeId];
  if (!gen) throw new Error(`Unknown question type: ${typeId}`);
  return gen();
}
