# JavaScript Course — Part I: Core Language & TypeScript

## Overview

Part I focuses on **deep understanding of JavaScript as a programming language**.  
Students learn JavaScript fundamentals, internal execution model, programming paradigms, and asynchronous behavior before moving to TypeScript.

The goal is to build **strong mental models of the language**, which are essential for professional JavaScript development.

JavaScript is a **dynamic, prototype-based, multi-paradigm language** supporting functional and object-oriented programming styles.

---

# Module 1 — JavaScript Fundamentals

## Goals

- Understand basic JavaScript syntax
- Learn primitive and reference data types
- Practice fundamental programming constructs

## Topics

### Runtime Environments

- Browser runtime
- Node.js runtime
- ECMAScript standard

### Variables

- `var`
- `let`
- `const`

### Primitive Data Types

- `number`
- `string`
- `boolean`
- `null`
- `undefined`
- `symbol`
- `bigint`

### Reference Types

- `object`
- `array`
- `function`

### Operators

- Arithmetic operators
- Comparison operators
- Logical operators
- Nullish coalescing `??`
- Optional chaining `?.`
- Bitwise operators*

### Control Flow

- `for`
- `while`
- `if / else`
- `switch`
- `for...of`
- `for...in`

### Error Handling

- `try` / `catch` / `finally`

## Exercises

- FizzBuzz (multiple implementations)
- Palindrome checker
- Frequency counter algorithm
- Implement simple sorting algorithms:
  - Bubble sort
  - Selection sort

---

# Module 2 — Functions & Functional Programming

## Goals

- Understand functions as first-class objects
- Introduce functional programming principles

## Topics

### Functions

- Function declarations
- Function expressions
- Arrow functions

### Function Parameters

- Default parameters
- Rest parameters
- Spread operator

### Higher Order Functions

- Passing functions as arguments
- Returning functions

### Functional Array Methods

- `map`
- `filter`
- `reduce`
- `some`
- `every`

### Functional Programming Concepts

- Pure functions
- Immutability
- Referential transparency

## Exercises

- Implement `map`, `filter`, `reduce` manually
- Recursive factorial
- Fibonacci sequence (recursive and memoized)

---

# Module 3 — Execution Context & JavaScript Internals

## Goals

Understand how JavaScript executes code internally.

This module builds mental models needed for debugging complex problems.

## Topics

### Execution Context

- Global execution context
- Function execution context

### Call Stack

- Stack frames
- Function invocation

### Scope

- Global scope
- Function scope
- Block scope

### Lexical Environment

Lexical scope determines variable accessibility based on the code structure. :contentReference[oaicite:1]{index=1}

### Closures

A closure allows a function to capture variables from its outer scope even after the outer function has finished executing. :contentReference[oaicite:2]{index=2}

### Hoisting

JavaScript moves declarations to the top of their scope during compilation. :contentReference[oaicite:3]{index=3}

### Memory Model

- Stack vs Heap
- Object references
- Mutation

### Type Coercion

- Implicit coercion
- `==` vs `===`

## Exercises

- Closure-based counter
- Implement memoization
- Predict `this` behavior
- Scope debugging exercises

---

# Module 4 — Objects, Prototypes & OOP

## Goals

Understand JavaScript’s object system and prototype inheritance.

## Topics

### Object Basics

- Object literals
- Property access
- Property descriptors

### Prototype System

- Prototype chain
- `__proto__`
- `Object.create`

### Constructor Functions

- Constructor pattern
- `new` operator

### Classes (ES6)

- Class syntax
- Constructors
- Methods
- Inheritance (`extends`, `super`)

### OOP Principles

- Encapsulation
- Composition vs inheritance

### Patterns

- Factory pattern
- Module pattern

## Exercises

- Implement custom class hierarchy
- Create factory-based object generator
- CLI-based task manager

---

# Module 5 — Advanced JavaScript Features

## Goals

Introduce modern language features used in professional development.

## Topics

### Destructuring

- Object destructuring
- Array destructuring

### Iterators

- Iteration protocol
- Custom iterators

### Generators

- `function*`
- Yield execution

### Symbols

- Unique object keys
- Built-in symbols

### Proxy & Reflect (Overview)

- Intercepting operations
- Metaprogramming

### Modules

- ES Modules
- Import / Export

### Weak Collections

- `WeakMap`
- `WeakSet`

---

# Module 6 — Asynchronous JavaScript

## Goals

Understand JavaScript's concurrency model.

JavaScript is **single-threaded but event-driven**, enabling asynchronous execution through an event loop.

## Topics

### Event Loop

- Call stack
- Task queue
- Microtasks vs macrotasks

### Timers

- `setTimeout`
- `setInterval`

### Callbacks

- Callback pattern
- Callback hell

### Promises

- Promise states
- Promise chaining
- Error propagation

### Async/Await

- Writing synchronous-looking async code
- Error handling

### Promise Combinators

- `Promise.all`
- `Promise.race`
- `Promise.allSettled`

## Exercises

- Convert callback APIs to promises
- Write retry logic for async functions
- Build async request pipeline

---

# Module 7 — TypeScript Fundamentals

## Goals

Introduce static typing to JavaScript development.

## Topics

### Introduction

- What TypeScript is
- Why TypeScript exists
- TypeScript compilation

### Basic Types

- `string`
- `number`
- `boolean`
- `any`
- `unknown`
- `void`
- `never`

### Type Inference

- Implicit typing
- Explicit typing

### Objects and Arrays

- Object types
- Array types
- Readonly types

### Functions

- Typed parameters
- Return types
- Optional parameters

### Union Types

- `string | number`
- Basic type guards

## Exercises

- Convert JS exercises to TypeScript
- Implement typed utility functions
- Typed Fibonacci implementation

---

# Module 8 — Advanced TypeScript

## Goals

Use TypeScript’s type system to model complex structures.

## Topics

### Interfaces vs Types

- Interface definition
- Interface extension
- Intersection types

### Generics

- Generic functions
- Generic classes
- Generic constraints

### Utility Types

- `Partial`
- `Required`
- `Readonly`
- `Pick`
- `Omit`
- `Record`

### Type Narrowing

- `typeof`
- `instanceof`
- Custom guards

### Enums

- Numeric enums
- String enums

## Exercises

- Implement generic data structures
- Typed API response model
- Generic Result type

---

# Module 9 — TypeScript in Practice

## Goals

Prepare students for real-world TypeScript usage.

## Topics

### Modules

- Type imports
- Module organization

### Typing Async Code

- `Promise<T>`
- Typed async functions

### Advanced Patterns

- Discriminated unions
- Exhaustive checks
- Function overloads

### Configuration

- `tsconfig.json`
- Strict mode

### Tooling

- ESLint
- Prettier
- IDE support

## Exercises

- Convert OOP project to TypeScript
- Build typed API client
- Implement typed event emitter

---

# Part I Outcome

After completing Part I, students should understand:

- JavaScript execution model
- Scope, closures, and hoisting
- Object system and prototypes
- Functional programming techniques
- Asynchronous programming
- TypeScript fundamentals and advanced typing

Students are then ready to move to **Part II — Production JavaScript & Full-Stack Development**.
