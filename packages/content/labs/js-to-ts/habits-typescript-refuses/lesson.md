# Habits TypeScript refuses

## What you will be able to do

Some of your JavaScript habits are about to get a rude reception. This issue takes four that everybody has, and each has a TypeScript way that is just as short. By the end you will be able to:

- build an object without starting from `{}`
- give back a value or nothing, and never a value or `false`
- accept a few kinds of value, and tell them apart in a way the compiler follows
- look something up by its key, and refuse a key that is not there

## The request from Odalys

> **Odalys:** Eleven students came in on Friday and we earned nothing. Their tickets said "studnet". The till shrugged and charged zero! And two people were sitting in row 1, one of whom had not booked. Wystan says the code is fine and the people are wrong.

The code does run. That is the trouble with it.

## An object built line by line

In JavaScript you start with an empty object and fill it in. The compiler gives the variable its type on that first line, when there is nothing in it:

```ts
const poster = {}
poster.race = 'Hill climb'
```

```
error TS2339: Property 'race' does not exist on type '{}'.
```

The usual escape, `{} as Poster`, claims the empty object is finished. Forget a property, and nobody tells you.

Write the object in one go, with everything it always has. Only what is optional comes later:

```ts
type Poster = { race: string; laps: number; sponsor?: string }

const poster: Poster = { race: 'Hill climb', laps: 12 }
if (sponsor) poster.sponsor = sponsor
```

A missing `laps` is now an error.

## One value, several kinds

Plenty of helpers give back an answer, or `false` when there is none. It reads well until somebody does sums with it, because in JavaScript `false + 1` is `1`. The compiler refuses that:

```
error TS2365: Operator '+' cannot be applied to types 'number | boolean' and 'number'.
```

In TypeScript, "no answer" is `undefined`, and the result type says so:

```ts
function punctureLap(notes: string[]): number | undefined
```

Every caller now has to deal with it before using the number. Compare with `=== undefined`. A plain `if (lap)` also throws away `0`, and lap 0 is a lap.

Values with several kinds come in as well. The old way to tell them apart is to look for a property. The compiler refuses to read one that only some of the kinds have:

```
error TS2339: Property 'size' does not exist on type 'string | Set<string>'.
```

Ask what the value **is**. `typeof` gives a word such as `'string'` or `'number'`. For an object made from a class, `instanceof` asks which class:

```ts
function riderCount(riders: string | Set<string>): number {
  if (riders instanceof Set) return riders.size
  return riders.split(',').length
}
```

After the `if`, only `string` is left, so `split` is allowed.

## Looking up by any text

```ts
const GEARS = { hill: 34, flat: 50 }

function teeth(gear: string): number {
  return GEARS[gear]
}
```

```
error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type '{ hill: number; flat: number; }'.
```

Fair enough: `gear` can be any text, and the table has two keys. Say that it is one of those, and let the compiler read them from the table:

```ts
type Gear = keyof typeof GEARS // 'hill' | 'flat'
```

Read it from the right. In a type, `typeof GEARS` is the type of that value, and `keyof` takes the names of its properties. Add a gear to the table, and `Gear` has it too. `teeth('hlil')` does not compile.

A `const` table can still be written to: `GEARS.hill = 3` is allowed. Put `as const` after the closing brace, and every property is read-only. It is the one `as` that makes the compiler stricter.

## Your work in this issue

Run `node src/habits.js` and look for the two lines that are wrong. Then open `src/habits.ts`.

For each task, paste the old body in and run `npm run types`. Read the error: you will meet it in every file you ever bring over. Then write it the typed way. Check does not accept `any`, or an `as` that hides the error. Keep the names and the `export`: that is how Check finds your work.
