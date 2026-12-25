# Values that may be missing

## What you will be able to do

In the last issue every call gave every value. Real calls are lazier, and JavaScript shrugs and fills the gap with `undefined`. TypeScript wants to know: was that on purpose? By the end of this issue you will be able to:

- let a call leave a value out, with a default or with a question mark
- write a function that takes any number of values
- take a set of options as one object, and fill in the ones that are missing

## The request from Nerys

> **Nerys:** Last night was all cloud, so nobody took a reading, and the sign at the door said "Seeing: NaN". A visitor asked me if NaN is a planet. I also printed a ticket without tea for a man who hates tea, and it promised him tea.
>
> **Wystan:** Everybody likes tea.

Wystan's sign helpers are in `src/signs.js`. Yours go in `src/signs.ts`. Seeing is the astronomers' word for how steady the sky is.

## A default, or a question mark

A parameter with a type is required. There are two ways to say it is not.

A **default** is for a value with an obvious usual choice. Here, most races are ten laps:

```ts
function lapSign(rider: string, laps: number = 10): string {
  return `${rider}, ${laps} laps`
}
lapSign('Bo Lind') // 'Bo Lind, 10 laps'
```

Inside the function, `laps` is always a number.

A **question mark** is for when "not there" means something of its own. Inside, the value is then a `number` or `undefined`, and the compiler wants you to deal with both:

```ts
function lapSign(rider: string, laps?: number): string {
  return `${rider}, ${laps.toFixed(1)} laps`
}
```

```
src/race.ts:2:23 - error TS18048: 'laps' is possibly 'undefined'.
```

Check first, and the complaint goes away, because after the `if` only a number is left:

```ts
if (laps === undefined) return rider
```

One warning. A template literal takes anything, so `${laps}` by itself compiles and prints "Bo Lind, undefined laps". The compiler does not proofread your signs.

## Any number of values

`Math.max` takes two numbers or twenty. Old JavaScript did that with `arguments`, a list-like thing that appears inside a function by magic. The compiler reads the brackets, sees no parameters, and refuses every call that gives one.

A **rest parameter** says it openly. Three dots collect everything the call gives into a real array:

```ts
function fastest(...laps: number[]): number | undefined {
  if (laps.length === 0) return undefined
  return Math.min(...laps)
}
fastest(61, 58, 64) // 58
```

Look at the result type. `number | undefined` reads "a number, or undefined". No laps, no fastest lap, and whoever calls this must now think about that. An honest `undefined` beats a `NaN`, because `NaN` has the type `number` and slips through every check until it reaches a sign.

## Options in one object

With three or four values to leave out, a call like `sign('Hollin', undefined, undefined, true)` is a riddle. Put them in one object, and give that object a type:

```ts
type RaceOptions = {
  laps?: number
  bell?: boolean
}

function raceText(town: string, options: RaceOptions = {}): string {
  const laps = options.laps ?? 10
  return `${town}, ${laps} laps`
}
```

The question marks let a call give either option. The `= {}` lets it give none. A misspelt `{ lap: 3 }` is refused.

Why `??`, and not the `||` you see in so much old code? Because `||` takes the other value for everything that counts as no: `undefined`, but also `false`, `0` and `''`. So `options.bell || true` is `true` even when somebody asked for `false`. The compiler can tell. Keep that in a `const` and compare it with `false`, and you get:

```
This comparison appears to be unintentional because the types 'true' and 'false' have no overlap.
```

In plain words: it can never be false, so why ask? `??` steps in only for `undefined` and `null`.

## Your work in this issue

Open `src/signs.ts`, with `src/signs.js` next to it. Work as before, and compare what both files print. This time, start each task with one question: what may a call leave out, and what happens then?

The calls under the functions already leave things out, so `npm run types` tells you when a function does not allow it yet. In Task 4 you also write a type, above the function, with a name of your choice.
