# Your own array methods

## What you will be able to do

So far every function you brought over knew what it was given: a booking, a sighting. The five helpers in this issue do not care. They work on a list of anything, and every codebase has a few like them. By the end you will be able to:

- write one function that works for every type and forgets none of them: a **generic** function
- let a callback decide the type of what comes back
- say what a function may not assume about a type it does not know
- write a check whose yes the compiler acts on

## The request from Odalys

> **Odalys:** Tonight's list on the door is numbered 01, 11, 21. Three visitors have asked me what became of sighting two. Could it be numbered the way people count?

The numbers come from Wystan's `mapList`. Nine years ago he wrote his own `map`, `filter` and `reduce`, because in his experience built-in things come and go. They did not go, and his versions have a few surprises in them. Once you have typed them yourself, you can read the types of the real ones.

## One function, any list

At the bike race, one person needs the last rider home, another the last lap time:

```ts
function lastRider(riders: Rider[]): Rider | undefined {
  return riders[riders.length - 1]
}
function lastTime(times: number[]): number | undefined {
  return times[times.length - 1]
}
```

Same body, twice. In JavaScript one function was enough, and a **type parameter** makes one enough here. It is a name in angle brackets for a type that each call fills in:

```ts
function lastOf<T>(list: T[]): T | undefined {
  return list[list.length - 1]
}
```

Call it with riders and `T` is `Rider`; call it with times and `T` is `number`. The compiler reads it off the argument, and what comes out has the type of what went in.

A callback can use `T` too, and bring a second type parameter:

```ts
function lastAs<T, U>(list: T[], read: (item: T) => U): U | undefined {
  const last = lastOf(list)
  return last === undefined ? undefined : read(last)
}
lastAs(riders, (rider) => rider.name) // string | undefined
```

`T` comes from the list, and `U` from what the callback gives back.

## What you may not assume

Inside the function, `T` could be anything. Here is a JavaScript habit that worked as long as every list held numbers:

```ts
function lastOr<T>(list: T[], fallback: T): T {
  return list[list.length - 1] || 0
}
```

```
error TS2322: Type '0 | NonNullable<T>' is not assignable to type 'T'.
  'T' could be instantiated with an arbitrary type which could be unrelated to '0 | NonNullable<T>'.
```

The second line sounds worse than it is. Somebody may call this with a list of riders, and 0 is no rider. When you read "could be instantiated with", look for the place where the body made up its mind about `T`.

One assumption the compiler lets through. An item may count as false, as `0` and `''` do. So `if (last)` does not ask whether there is a last item. It asks whether that item counts as true.

## A yes the compiler acts on

The timing board mixes numbers and words. This function tells them apart:

```ts
function isTime(entry: string | number): entry is number {
  return typeof entry === 'number'
}

const board = [61, 'crashed', 58]
const times: number[] = board.filter(isTime)
```

`entry is number` is a **type predicate**. The function still gives back true or false, and it also says what true means. After `if (isTime(entry))` the compiler treats the entry as a number, and the built-in `filter` gives back a `number[]`. With plain `boolean` as the result type, that last line is refused.

The compiler takes your word for it. A predicate that says yes to the wrong values still compiles, so asking the right question is up to you.

## Your work in this issue

Read `src/arrays.js` first and run it: more than one line prints something odd. Then fill in `src/arrays.ts`, one function at a time. Copying a body gets you most of the way. The compiler, or the printed line, shows what is wrong with the rest.

Write the loops of Tasks 1 to 4 yourself, without the built-in method that does the same job. `npm run types` checks your file, and `node src/arrays.ts` runs it.
