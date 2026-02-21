/**
 * VESOL Test Prep - Configuration & Constants
 *
 * Central place for question type definitions, labels, and app-wide settings.
 * When a backend is added later, this module can be replaced with API-fetched config.
 */

export const QUESTION_TYPES = {
  1:  { id: 1,  name: 'Basic Addition',            shortName: 'Addition',       answerType: 'integer' },
  2:  { id: 2,  name: 'Basic Subtraction',         shortName: 'Subtraction',    answerType: 'integer' },
  3:  { id: 3,  name: 'Skip Counting by 5s',       shortName: 'Skip Counting',  answerType: 'integer' },
  4:  { id: 4,  name: 'Counting Objects',           shortName: 'Counting',       answerType: 'integer' },
  5:  { id: 5,  name: 'Basic Multiplication by 2',  shortName: 'Multiply by 2',  answerType: 'integer' },
  6:  { id: 6,  name: 'Determining Half',           shortName: 'Halving',        answerType: 'integer' },
  7:  { id: 7,  name: 'Number Line Place Value',    shortName: 'Number Line',    answerType: 'string'  },
  8:  { id: 8,  name: 'Value of Nickels',           shortName: 'Nickels',        answerType: 'string'  },
  9:  { id: 9,  name: 'Hours on a Digital Clock',   shortName: 'Clock',          answerType: 'string'  },
  10: { id: 10, name: 'Shapes by Number of Sides',  shortName: 'Shapes',         answerType: 'string'  },
  11: { id: 11, name: 'Basic Graphs',               shortName: 'Graphs',         answerType: 'string'  },
  12: { id: 12, name: 'Basic Square Numbers',        shortName: 'Square Numbers', answerType: 'integer' },
  13: { id: 13, name: 'Comparing Numbers',           shortName: 'Comparing',      answerType: 'string'  },
};

export const ALL_TYPE_IDS = Object.keys(QUESTION_TYPES).map(Number);

export const QUIZ_MODES = {
  STANDARD: 'standard',
  RANDOM:   'random',
  CUSTOM:   'custom',
};

export const FEEDBACK_DELAY_MS = 2500;

export const IMAGES = {
  hat:            'pictures/hat.png',
  whiteDuck:      'pictures/whiteDuck.png',
  darkDuck:       'pictures/darkDuck.png',
  nickel:         'pictures/nickel.png',
  clock:          'pictures/clock.png',
  numberLine:     'pictures/raw_numberLine.png',
  blankGraph:     'pictures/blankGraph.png',
  squareUnit:     'pictures/squareUnit.png',
  shapecircle:    'pictures/shapecircle.png',
  shapeSquare:    'pictures/shapeSquare.png',
  shapeTriangle:  'pictures/shapeTriangle.png',
  shapeRectangle: 'pictures/shapeRectangle.png',
  grid2x2:        'pictures/2x2.png',
  grid3x3:        'pictures/3x3.png',
  grid4x4:        'pictures/4x4.png',
  grid5x5:        'pictures/5x5.png',
  dog:            'pictures/dog.png',
  cat:            'pictures/cat.png',
  logo:           'pictures/VAAPlogo.png',
};

/** Number words for display */
export const NUMBER_WORDS = [
  '', 'one', 'two', 'three', 'four', 'five',
  'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve',
];

/** Cents words for nickel questions */
export const CENTS_WORDS = {
  5:  'five cents',
  10: 'ten cents',
  15: 'fifteen cents',
  20: 'twenty cents',
  25: 'twenty-five cents',
  30: 'thirty cents',
  35: 'thirty-five cents',
};
