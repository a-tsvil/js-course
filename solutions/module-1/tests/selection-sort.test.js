const test = require('node:test');
const assert = require('node:assert/strict');
const { selectionSort } = require('../src/selectionSort');

test('selectionSort returns a new array sorted in ascending numeric order', () => {
  assert.deepEqual(selectionSort([64, 25, 12, 22, 11]), [11, 12, 22, 25, 64]);
});

test('selectionSort keeps input array unchanged (non-mutating behavior)', () => {
  const input = [9, 7, 5, 3];
  const output = selectionSort(input);
  assert.deepEqual(output, [3, 5, 7, 9]);
  assert.deepEqual(input, [9, 7, 5, 3]);
});
