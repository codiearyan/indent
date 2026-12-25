# Results and states

## What you will be able to do

Up to now Wystan went first. His JavaScript was always there to read, and you gave it types. That part is done. From this issue on there is no `.js` file, only empty functions in a TypeScript file, and a wish. So you start where TypeScript is at its best: with the types, before any code that uses them. By the end of this issue you will be able to:

- give back good news or bad news as one value, instead of throwing
- turn text from outside into a value you can trust
- describe a thing by the states it can be in, so that impossible ones cannot be written
- let the compiler tell you which case you forgot

## The request from Nerys

> **Nerys:** One booking came in without a name, and the helper threw an error halfway down the list. Eleven good bookings went down with it! I want to hear what is wrong with the one and keep the eleven. And the board says Old Brass is watching Saturn. Old Brass is parked. It is pointing at the car park.

All four tasks are in `src/results.ts`.

## A result instead of a throw

A `throw` is easy to miss: nothing in the type of a function says it may happen. A union does say so. The bike race takes entries, and some are turned down:

```ts
type Entry<T> = { state: 'in'; data: T } | { state: 'out'; why: string }
```

Nobody can read `entry.data` without asking for the `state` first. You wrote such a type for `settleAll`.

A small function that makes the bad kind has a puzzle in it. An entry that is out has no data, so what is its `T`? With `Entry<unknown>` it does not fit where an `Entry<number>` is asked for. The answer is `never`, the type of a value that never comes:

```ts
function scratch(why: string): Entry<never> {
  return { state: 'out', why }
}
const entry: Entry<number> = scratch('flat tyre')
```

There will never be data in it, so it fits an entry of anything.

## Text from outside

`JSON.parse` gives back `any`, because it cannot know what the text holds. Give it a type that is honest about that, `const data: unknown = JSON.parse(text)`, and find out the rest in steps:

```ts
function readLap(data: unknown): number | null {
  if (typeof data !== 'object' || data === null) return null
  if (!('seconds' in data) || typeof data.seconds !== 'number') return null
  return data.seconds
}
```

Each step teaches the compiler something. `typeof` says it is an object, but `typeof null` is `'object'` too, so ask for `null` as well, or you will read `'data' is possibly 'null'`. `in` says the property is there. Only then may you look at what it is. The compiler remembers this for `data.seconds`, not for the whole object, so build a new object from the parts you checked. Helpers such as `Number.isInteger` answer you but teach the compiler nothing, so ask `typeof` first.

## States, and what happens to them

Some things are always in one of a few states. Write each as a shape of its own, with only what belongs to it:

```ts
type Signal = { kind: 'go' } | { kind: 'stop'; why: string } | { kind: 'slow' }
```

A signal that says go and has a reason to stop cannot be written down. That is a bug you will never have. A `switch` then takes the kinds one by one:

```ts
function flag(signal: Signal): string {
  switch (signal.kind) {
    case 'go':
      return 'green flag'
    case 'stop':
      return `red flag, ${signal.why}`
  }
}
```

```
error TS2366: Function lacks ending return statement and return type does not include 'undefined'.
```

Slow was forgotten, and the compiler found the hole. It can do that because the result type is written, and because there is no `default`. A `default` would have taken `slow` without a word, and every kind somebody adds next year.

## Your work in this issue

Open `src/results.ts` and write the types of each task before its functions. Tasks 2 and 3 use the `Result` of Task 1, and `ok` and `fail` save you some typing there. Run `npm run types` after each task, and `node src/results.ts` to see what your functions give back. Put `export` in front of the types too: that is how Check finds them.
