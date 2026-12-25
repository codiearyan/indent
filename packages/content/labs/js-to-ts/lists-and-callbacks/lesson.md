# Lists and callbacks

## What you will be able to do

The observatory logs everything anybody sees through a telescope, and Wystan's helpers go through that log with `map`, `filter`, `sort` and `reduce`. By the end of this issue you will be able to:

- type a list, and say what comes back when it is empty
- say in the type that a function will not change a list
- type a function that is passed to your function
- type an object that starts empty and grows a key at a time

## The request from Odalys

> **Odalys:** On Tuesday it was cloudy. Nobody saw a thing, and the log was empty. So the report crashed! It is a report. It should say zero and go home. Also, the sign at the gate thinks the log starts with Jupiter. It does not start with Jupiter.

## Lists, and the empty one

`Lap[]` is a list of laps. Inside `map` and `filter` you write no types, the compiler knows what the list holds:

```ts
type Lap = { rider: string; seconds: number }

function seconds(laps: Lap[]): number[] {
  return laps.map((lap) => lap.seconds)
}
```

There is one thing the compiler does not know: how long the list is. `laps[0]` has the type `Lap`, even when the list is empty and the value is `undefined`. So you have to say it, in the result type:

```ts
function firstLap(laps: Lap[]): Lap | undefined {
  return laps[0]
}
```

Now a caller who writes `firstLap(laps).rider` is told `Object is possibly 'undefined'`, and checks first.

`reduce` has the same blind spot. Without a value to start from, it compiles, and on an empty list it stops the program:

```
TypeError: Reduce of empty array with no initial value
```

So for every list, ask what the answer is when it is empty.

Then there is `sort`. It does not make a new list. It puts the list it is called on in order, and that list belongs to the caller. Write `readonly` in front of the type, and the compiler watches for you:

```ts
function slowest(laps: readonly Lap[]) {
  laps.sort((a, b) => b.seconds - a.seconds)
}
```

```
error TS2339: Property 'sort' does not exist on type 'readonly Lap[]'.
```

`[...laps]` is a copy, and a copy is yours to sort.

## A function as a parameter

A callback has a type like any other value: what it takes, an arrow, and what it gives back.

```ts
function countLaps(laps: Lap[], test: (lap: Lap) => boolean): number {
  let count = 0
  for (const lap of laps) if (test(lap)) count += 1
  return count
}

countLaps(laps, (lap) => lap.seconds < 300)
```

The call needs no types. `lap` is a `Lap`, because `countLaps` says so.

One old habit does not come along. `list.filter(Boolean)` throws out every `false` when it runs, but the compiler does not follow it. To the compiler the list may still hold them:

```
error TS2322: Type '(string | false)[]' is not assignable to type 'string[]'.
```

So never put them in.

## An object that starts empty

To keep the best time of each rider, in JavaScript you start with `{}` and add keys. In TypeScript, `{}` is an object with no known keys, so adding one is refused:

```
error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type '{}'.
```

Say what the object will hold before it holds it. `Record<string, number>` is an object with any text as a key and a number as each value:

```ts
const best: Record<string, number> = {}
best['Ivo'] = 291
```

`reduce` takes its type from the value it starts with, so a bare `{}` there gives the same error. Start it with a `const` like the one above, write `reduce<Record<string, number>>(...)`, or use a loop.

Like `laps[0]`, `best['Nobody']` counts as a number and is really `undefined`. When a key may be new, give it something to start from.

## Your work in this issue

Run `node src/sightings.js` to see what Wystan's helpers print, then open `src/sightings.ts`. The type `Sighting` and the log are there already. Bring the four functions over, in order.

The JavaScript of Tasks 1 and 2 has mistakes that compile without a word, so watch the empty list and the caller's list yourself. In Tasks 3 and 4 the compiler does the complaining. Keep the names and the `export`: that is how Check finds your functions.
