# Events that know their data

## What you will be able to do

A star night is a string of small announcements: clouds came in, somebody found Saturn, the gate closes. Whoever cares should hear them, and whoever announces should not need a list of who that is. The tool for that is an **emitter**. You build one here with no JavaScript to copy from. By the end of this issue you will be able to:

- make a type that follows every property of another type
- tie a name and its data together, so a wrong pair is refused
- write a function that makes an object of functions, and say what is in it
- build small helpers on top, such as "the first time only" and "wait until"

## The request from Nerys

> **Nerys:** Last Friday the clouds rolled in at ten. Wystan knew. Odalys knew. I was still at the front desk, selling people tickets to look at fog. I want to be *told* things.

Wystan's answer so far is to shout down the hill. All five tasks are in `src/emitter.ts`.

## A type made from another type

At a bike race, each field of the entry form may have a test. A **mapped type** goes through the names of one type and makes a property for each:

```ts
type Rider = { name: string; laps: number }

type Tests<Shape> = { [Key in keyof Shape]?: (value: Shape[Key]) => boolean }

const tests: Tests<Rider> = { laps: (laps) => laps > 0 }
```

Read the middle line as a loop. `Key` is `'name'` first, then `'laps'`, and `Shape[Key]` is the type of that property. So the test of `laps` is given a number, and nobody had to write that down. The `?` means a test may be missing, and then the compiler makes you deal with `undefined` when you read it.

Add a field to `Rider`, and `Tests<Rider>` has it too.

## One name for the whole call

`keyof Shape` means *any* of the names. Look what happens when a function says it twice:

```ts
function passes<Shape>(tests: Tests<Shape>, key: keyof Shape, value: Shape[keyof Shape]): boolean

passes(tests, 'laps', 'three') // compiles
```

`'three'` is fine for *some* property, so it is let through. Give the name in the call a type parameter of its own, and the value follows that one name:

```ts
function passes<Shape, Key extends keyof Shape>(
  tests: Tests<Shape>,
  key: Key,
  value: Shape[Key]
): boolean {
  return tests[key]?.(value) ?? true
}
```

```
error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.
```

You write neither type at the call. The compiler finds `Shape` in the first argument and `Key` in the second.

## A function that makes an object of functions

You do not need a class for something that remembers. A function can keep a value and give back an object of functions that use it, like the wrappers you wrote earlier. In the object's type, each function can have a type parameter of its own:

```ts
type Form<Shape> = {
  set<Key extends keyof Shape>(key: Key, value: Shape[Key]): void
  filled(): number
}

function createForm<Shape>(): Form<Shape> {
  const values: Partial<Shape> = {}
  return {
    set(key, value) {
      values[key] = value
    },
    filled() {
      return Object.keys(values).length
    }
  }
}

const form = createForm<Rider>()
```

Inside `set`, the parameters need no types: the result type already says what they are. The call does need `<Rider>`, because `createForm` takes no arguments the compiler could learn `Shape` from.

One more thing for the last task. `Object.keys` gives back plain `string`s, so the compiler no longer knows they are names of `Shape`. A `for (const key in tests)` loop keeps that: with a `tests` of type `Tests<Shape>`, `key` is still one of its names.

## Your work in this issue

Open `src/emitter.ts`. `NightEvents` says what can happen on the hill. Your helpers should never mention it, because Check brings events of its own.

Task 2 calls your `announce`, and the last three are handed an emitter, so go in order. Some lines that show your work are switched off with `//` until the function above them exists. `npm run types` lists what is missing, and `node src/emitter.ts` lets you hear the hill. Check does not accept `any` or `as`: if you feel you need one, look for a name that is not tied to its data yet.
