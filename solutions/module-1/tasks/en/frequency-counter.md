# Frequency Counter

## Goal

Practice accumulation with objects.

## Function

`frequencyCounter(items)`

## Input

- `items` (`Array`)

## Output

- Returns object where:
  - key is item string representation
  - value is occurrence count

## Important Details

- JavaScript object keys are strings
- `1` becomes `'1'`, `true` becomes `'true'`

## Examples

- `frequencyCounter(['a', 'b', 'a'])` -> `{ a: 2, b: 1 }`
- `frequencyCounter([1, 1, true, false])` -> `{ 1: 2, true: 1, false: 1 }`
