# Your first rewrite

## What you will be able to do

Merrowdale Observatory sits on a hill and sells tickets to star nights. Odalys runs it. Nerys is at the front desk and prints the signs. Wystan keeps the telescopes, and over nine years he has written every bit of JavaScript the place runs on, in one folder they call the helpers. You bring that folder over to TypeScript, one file at a time. By the end of this issue you will be able to:

- bring a JavaScript function over to TypeScript
- say which types it needs, and which ones you can leave to the compiler
- tell whether the compiler found a habit or a bug

## The request from Odalys

> **Odalys:** The sign for the two-hour eclipse night says "Runs for: undefined". I stood next to it all evening, explaining. Wystan says the helpers are fine.
>
> **Wystan:** The helpers *are* fine. Nobody ever ran a night of exactly two hours before.

His originals are in `src/text.js`. Yours go in `src/text.ts`.

## How a rewrite goes

Here is a helper from a small bike race, in JavaScript:

```js
function riderTag(name, number) {
  const short = name.trim().toUpperCase()
  return `${short} #${number}`
}
```

And in TypeScript:

```ts
function riderTag(name: string, number: number): string {
  const short = name.trim().toUpperCase()
  return `${short} #${number}`
}
```

The body did not change by a letter. All JavaScript syntax is TypeScript syntax too, so you copy it. What you add is at the edges: a type after each parameter, and the type of the result after the round brackets. `short` needs nothing, because the compiler sees that `toUpperCase` gives text.

To find a type, look at what the body does with a value, and at who calls the function. For most helpers, `string`, `number` and `boolean` (true or false) are enough.

What does it buy you? A call such as `riderTag('Bo Lind', '7')` is now refused before anybody runs it:

```
src/race.ts:5:21 - error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.
```

Line 5, column 21, then the reason.

## What the compiler finds in old code

Once the edges have types, the compiler reads the body, and it often objects. Not every complaint is a bug.

Some are **habits**. In JavaScript one variable may hold a number now and a text later. In TypeScript, a variable keeps the type of its first value:

```ts
function lapText(seconds: number): string {
  let time = seconds / 60
  time = time.toFixed(1) + ' min'
  return `${time} a lap`
}
```

```
src/race.ts:8:3 - error TS2322: Type 'string' is not assignable to type 'number'.
```

The code works. It only needs a second name: `const minutes`, then `const text`.

Others are **bugs** that nobody has met yet. Look for these:

- One way through the function gives nothing back. The message starts with "Function lacks ending return statement".
- A function gives back one kind of value on Monday and another on Tuesday. Write the result type you *want*, not everything the old body happens to give, and the odd `return` stands out.
- A line converts a value that no longer needs it. Callers used to send the wrong thing. Now they cannot.

One error can cause the next, so fix the first and run it again.

## Two commands, two jobs

`npm run types` starts the compiler. It checks every type and runs nothing.

`node src/text.ts` runs the file. Node skips over the types as if they were not there, and does **not** check them. A file full of type errors may run anyway, and a file without any may still print nonsense.

And you have a luxury: the old version. Run `node src/text.js` too and compare, line by line. Where the two differ, one of them is wrong, and it is not always yours.

## Your work in this issue

Open `src/text.ts`, with `src/text.js` next to it. For each task:

1. copy the function over the empty one
2. give the edges their types
3. run `npm run types` and settle what it finds
4. run both files and compare

Errors about functions you have not brought over yet can wait. The compiler has something to say about all four bodies: decide whether it found a habit or a bug. When Wystan's code and the task disagree, the task is right. Leave `src/text.js` as it is. Wystan checks. Keep each name and its `export`: that is how Check finds them.
