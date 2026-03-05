# FizzBuzz

## Goal

Practice loops, condition order, and output formatting.

## Function

`fizzBuzz(limit)`

## Input

- `limit` (`number`)

## Output

- Returns array of strings from `1` to `limit` (inclusive)
- Replace:
  - multiples of `3` with `'Fizz'`
  - multiples of `5` with `'Buzz'`
  - multiples of both with `'FizzBuzz'`
- If `limit <= 0`, return `[]`

## Important Details

- Non-replaced numbers must be strings (`'1'`, `'2'`, ...)
- Check `15` case before separate `3`/`5` checks

## Example

`fizzBuzz(15)` ->
`['1', '2', 'Fizz', '4', 'Buzz', 'Fizz', '7', '8', 'Fizz', 'Buzz', '11', 'Fizz', '13', '14', 'FizzBuzz']`
