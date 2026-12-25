# Functions that wrap functions

## What you will be able to do

A wrapper takes a function and gives you another one that does a little more: it runs only once, or it remembers, or it waits. Every codebase has a few, and interviewers love them. The hard part is that the new function should still *be* the old one, with the same arguments and answer. By the end of this issue you will be able to:

- type a function that takes a function and gives one back
- keep the types of its arguments, however many there are
- tell "no answer yet" from "the answer is `undefined`"
- write `once`, `memoize` and `debounce`, and say where each goes wrong

## The request from Odalys

> **Odalys:** Last night two people pressed the button and the motor tried to open the roof twice. It is one roof. Also, the weather station sent a bill, and Nerys says the search box looks for "undefined". I have never heard of that star.
>
> **Wystan:** It works for the sign.

All four functions are in `src/wrap.js`. You write them in `src/wrap.ts`.

## A function in, a function out

This wrapper runs a function twice, for the clock at a bike race:

```ts
function twice<T>(fn: (value: T) => T): (value: T) => T {
  return (value) => fn(fn(value))
}
const twoLaps = twice((seconds: number) => seconds + 412)
twoLaps(0) // 824
```

`(value: T) => T` is a function type: what it takes, an arrow, what it gives. It is there twice, for the function that goes in and for the one that comes out, so `twoLaps` takes a number and gives a number.

A type parameter used in two places says that those two must fit. Here the answer of `fn` goes back into `fn`, so both are `T`. When two types may differ, give each its own name.

## Any arguments at all

This one prints a line, then runs any function. A first try, with `unknown`:

```ts
type Loose = (...args: unknown[]) => unknown

function announced(fn: Loose): Loose {
  return (...args) => {
    console.log('Over the line!')
    return fn(...args)
  }
}
announced((rider: string, lap: number) => `${rider}, lap ${lap}`)
```

```
error TS2345: Argument of type '(rider: string, lap: number) => string' is not assignable to parameter of type 'Loose'.
  Types of parameters 'rider' and 'args' are incompatible.
    Type 'unknown' is not assignable to type 'string'.
```

`Loose` promises to take anything, and this function wants a text and a number. So give the whole list of arguments one type parameter:

```ts
function announced<A extends unknown[], R>(fn: (...args: A) => R): (...args: A) => R {
```

The body stays the same. For this call `A` is `[rider: string, lap: number]` and `R` is `string`. Forget the lap, and the compiler says `Expected 2 arguments, but got 1`.

## What a wrapper remembers

A variable made in the wrapper, outside the function it gives back, stays alive between calls. Each wrapped function gets its own. Two things go wrong there.

**The answer that looks like no answer.** Bib 7 rides without a team, and nobody has looked up bib 8:

```ts
const teams = new Map<number, string | undefined>()
teams.set(7, undefined)
teams.get(7) // undefined
teams.get(8) // undefined
```

`undefined`, `0` and `false` can all be real answers. So do not ask the answer whether it is there. Ask something beside it: `teams.has(7)`, or a flag such as `let looked = false`. The compiler does not connect the two, and may say:

```
Type 'R | undefined' is not assignable to type 'R'.
```

With a flag beside it, declare the variable as plain `let answer: R`: the compiler trusts you to fill it first. After `has`, a cast is fair.

**The timer.** `setTimeout` gives a number in a browser and an object in Node. `ReturnType<typeof setTimeout>` is right in both: "whatever `setTimeout` gives back". If you then read `Type 'number' is not assignable to type 'Timeout'`, look at the function you handed over. It wants arguments that `setTimeout` was not given, so the compiler tried the browser's version instead.

## Your work in this issue

Run `node src/wrap.js` and compare what it prints with what Odalys says. Then open `src/wrap.ts`. In `once`, the compiler is happy before the roof is, so run your file as well as `npm run types`.

`debounce` comes last. If you can write it without looking, you can write it in an interview.
