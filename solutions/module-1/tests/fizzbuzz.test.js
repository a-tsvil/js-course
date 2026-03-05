const test = require('node:test');
const assert = require('node:assert/strict');
const { fizzBuzz } = require('../src/fizzBuzz');

test('fizzBuzz(15) returns stringified sequence with Fizz/Buzz/FizzBuzz substitutions', () => {
  assert.deepEqual(fizzBuzz(15), [
    '1', '2', 'Fizz', '4', 'Buzz',
    'Fizz', '7', '8', 'Fizz', 'Buzz',
    '11', 'Fizz', '13', '14', 'FizzBuzz'
  ]);
});

test('fizzBuzz(limit <= 0) returns empty array because sequence start is invalid', () => {
  assert.deepEqual(fizzBuzz(0), []);
});
