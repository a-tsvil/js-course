const test = require('node:test');
const assert = require('node:assert/strict');
const { frequencyCounter } = require('../src/frequencyCounter');

test('frequencyCounter aggregates repeated string values into occurrence counts', () => {
  assert.deepEqual(frequencyCounter(['a', 'b', 'a', 'c', 'b', 'a']), {
    a: 3,
    b: 2,
    c: 1
  });
});

test('frequencyCounter stringifies number/boolean keys and counts each occurrence', () => {
  assert.deepEqual(frequencyCounter([1, 1, 2, true, true, false]), {
    1: 2,
    2: 1,
    true: 2,
    false: 1
  });
});
