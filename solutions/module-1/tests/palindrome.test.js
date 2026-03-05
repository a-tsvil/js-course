const test = require('node:test');
const assert = require('node:assert/strict');
const { isPalindrome } = require('../src/palindrome');

test('isPalindrome returns true for symmetric words and false for non-palindromes', () => {
  assert.equal(isPalindrome('level'), true);
  assert.equal(isPalindrome('javascript'), false);
});

test('isPalindrome normalizes case and removes punctuation/spaces before comparison', () => {
  assert.equal(isPalindrome('A man, a plan, a canal: Panama!'), true);
});
