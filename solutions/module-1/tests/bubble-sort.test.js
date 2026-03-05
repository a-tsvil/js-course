const test = require('node:test');
const assert = require('node:assert/strict');
const { bubbleSort } = require('../src/bubbleSort');

test('bubbleSort returns a new array sorted in ascending numeric order', () => {
  assert.deepEqual(bubbleSort([5, 1, 4, 2, 8]), [1, 2, 4, 5, 8]);
});

test('bubbleSort keeps input array unchanged (non-mutating behavior)', () => {
  const input = [3, 2, 1];
  const output = bubbleSort(input);
  assert.deepEqual(output, [1, 2, 3]);
  assert.deepEqual(input, [3, 2, 1]);
});
