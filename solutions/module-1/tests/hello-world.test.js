const test = require('node:test');
const assert = require('node:assert/strict');
const { helloWorld } = require('../src/helloWorld');

test('helloWorld() returns "Hello, World!" when no name is provided', () => {
  assert.equal(helloWorld(), 'Hello, World!');
});

test('helloWorld(name) inserts the provided name into the greeting template', () => {
  assert.equal(helloWorld('Student'), 'Hello, Student!');
});
