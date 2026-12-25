# Promises that say what they bring

## What you will be able to do

The wrappers of the last issue did their work right away. The next four helpers wait: for a motor, for a camera, for clouds to pass. The type of a promise says what it will bring. It does not say how things can go wrong, and that is where Wystan's helpers go quiet. By the end of this issue you will be able to:

- say what a promise brings, or that it brings nothing
- write helpers that take a promise of anything and keep the type of its value
- treat a caught error as what it is: anything at all
- bring good and bad news home in one list

## The request from Odalys

> **Odalys:** Last night the sign said the dome was open, and forty people stood looking at a closed one. The code is supposed to wait for the motor. Wystan says it does. I timed it, and it waits for nothing! Then the camera froze, and we found out at breakfast. When something goes wrong on this hill, I would like to be told.

Wystan's JavaScript is in `src/later.js`. Yours goes in `src/later.ts`.

## What a promise brings

The bike race has a timing gate that takes a moment to answer. `Promise<number>` is a promise that brings a number:

```ts
function lapTime(rider: string): Promise<number> {
  return new Promise((resolve) => setTimeout(() => resolve(412), 100))
}
const lap = await lapTime('Bo') // number
```

Without that result type you get `Promise<unknown>`: `new Promise` alone cannot know what `resolve` will be called with. When there is nothing to bring, write `Promise<void>`. Forget the `await`, and the compiler notices:

```
error TS2339: Property 'toFixed' does not exist on type 'Promise<number>'.
```

A helper that takes a promise of anything has a type parameter, like the ones you wrote before:

```ts
function timed<T>(ride: () => Promise<T>): Promise<T> {
  console.log('Started at', Date.now())
  return ride()
}
```

Look at the parameter. A `Promise<T>` is a ride that is already under way. A `() => Promise<T>` is a ride `timed` starts itself, and could start again. When a message says `Awaited<T>`, read it as `T`.

## A failure is not in the type

`Promise<number>` says nothing about failing. It is tempting to bring a word instead:

```ts
function ride<T>(work: Promise<T>): Promise<T> {
  return work.catch(() => 'crashed')
}
```

```
error TS2322: Type 'Promise<string | T>' is not assignable to type 'Promise<T>'.
```

Whoever was promised a time should not get a word that looks like one. When it did not work, let the promise fail. Code that only throws brings no value, so it fits a promise of any type.

In a `catch` block the error is `unknown`, because JavaScript can throw anything, a plain text included. `error.message` is refused with `'error' is of type 'unknown'` until `error instanceof Error` has said yes. The callbacks of `then` and `catch` are a trap: there the error arrives as `any`, and nothing is checked. Write `(error: unknown)` yourself.

One thing no type tells you: when a promise fails and nobody is listening at that moment, Node stops the program.

## Two shapes in one list

A rider comes home with a time, or drops out with a reason. One property tells the two shapes apart:

```ts
type Finish = { place: 'home'; seconds: number } | { place: 'out'; why: string }
```

After `if (finish.place === 'home')` you may read `finish.seconds`, and not before. Making one inside a callback has a catch:

```ts
function finishes(riders: string[]): Promise<Finish[]> {
  const laps = riders.map((rider) => lapTime(rider).then((seconds) => ({ place: 'home', seconds })))
  return Promise.all(laps)
}
```

Read the last line of the long message first:

```
          Type 'string' is not assignable to type '"home"'.
```

Nobody told the callback what it makes, so `'home'` became any text. Tell it, and the message is gone: `(seconds): Finish => ({ place: 'home', seconds })`.

## Your work in this issue

Run `node src/later.js` first: something is off in each helper, and the compiler will stop at most of it. Then write them one by one in `src/later.ts`, with `npm run types` after each. When a message starts with `No overload matches this call`, the function can be called in several ways and yours fits none: read its last lines. Task 2 may use your `sleep`. Keep the names and the `export` in front: that is how Check finds them.
