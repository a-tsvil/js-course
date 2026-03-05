# Palindrome Checker

## Goal

Practice normalization and string comparison logic.

## Function

`isPalindrome(value)`

## Input

- `value` (`string`)

## Output

- Returns `true` if normalized text is the same forward and backward
- Otherwise returns `false`

## Normalization Rules

- Convert to lowercase
- Remove non-alphanumeric characters (spaces, punctuation, symbols)

## Examples

- `isPalindrome('level')` -> `true`
- `isPalindrome('javascript')` -> `false`
- `isPalindrome('A man, a plan, a canal: Panama!')` -> `true`
