# Data you cannot trust

## What you will be able to do

So far every value came from code you could read. This issue is about the others: whatever another system sends you. The compiler cannot look inside a message that has not arrived yet, so you find out for yourself what is in it. By the end of it you will be able to:

- say what `any` hides, and use `unknown` in its place
- check an object from outside, one question at a time
- read a list out of JSON without letting one bad entry spoil it
- use `never` to stop on a case nobody handled

## The request from Imogen

> **Imogen:** The cafe on Mill Street has a till that sends us its orders. On Monday it asked for "a few" tins, and we printed a slip for NaN of them. Bryn asked me what a NaN weighs. Can we look at what they send *before* we believe it?

All four tasks are in `src/cafe.ts`.

## any believes everything

You have seen `any` in error messages. It means "do not check this":

```ts
function sconeText(scone: any): string {
  return `${scone.count} ${scone.flavor} scones`
}
console.log(sconeText({ flavour: 'cheese', count: 6 }))
```

The compiler is silent, and Node prints `6 undefined scones`. The property is `flavour`, but nobody looked.

`unknown` takes every value too. The difference is that you may not use it until you find out what it is:

```ts
function dozens(count: unknown): number {
  return count / 12
}
```

```
src/count.ts:2:10 - error TS18046: 'count' is of type 'unknown'.
```

What you did in the last issue works here too. After `if (typeof count === 'number')`, you may divide it. So `any` says "trust me", and `unknown` says "ask first".

## One question at a time

For an object it takes a few questions:

```ts
function flavourOf(tray: unknown): string {
  if (typeof tray !== 'object' || tray === null) return 'Not a tray'
  if (!('flavour' in tray)) return 'No flavour'
  if (typeof tray.flavour !== 'string') return 'Odd flavour'
  return tray.flavour
}
```

The first line rules out `null` by name, because `typeof null` is `'object'` too. The second makes sure the property is there, but not what is in it. Without the third you get:

```
src/tray.ts:4:3 - error TS2322: Type 'unknown' is not assignable to type 'string'.
```

When you need a checked object, build a new one from the parts you checked.

Data from outside mostly arrives as text, and `JSON.parse` turns it into a value. It gives you `any`, so the checking stops right where you need it. Write the type yourself, and it is back on:

```ts
const trays: unknown = JSON.parse(text)
```

Now the compiler makes you ask. For a list, the question is `Array.isArray(trays)`. And remember that `JSON.parse` throws when the text is broken, so it belongs in a `try`.

## never is what is left

In the last issue the compiler refused a `switch` that forgot a kind. But a till can also send a word nobody has heard of while the code runs, and then no `case` fits.

Once every kind has its `case`, nothing is left over, and the type for nothing at all is `never`. A function can ask for it:

```ts
type Oven = 'top' | 'bottom'

function noSuchOven(oven: never): never {
  throw new Error(`We have no oven called ${oven}`)
}

function degrees(oven: Oven): number {
  switch (oven) {
    case 'top':
      return 180
    case 'bottom':
      return 220
    default:
      return noSuchOven(oven)
  }
}
```

The result type is `never` as well, because a function that always throws never gives anything back. If the bakery buys a stone oven and somebody adds `'stone'` to `Oven`, the call in the `default` is refused, and the message names what you forgot:

```
src/oven.ts:14:25 - error TS2345: Argument of type '"stone"' is not assignable to parameter of type 'never'.
```

And a word that slips in while the code runs stops it with a clear error, not with a line nobody wrote.

## Your work in this issue

Open `src/cafe.ts` and run `npm run types` for your list of things to do. Leave the two types at the top as they are, and run `node src/cafe.ts` to see what it makes of the cafe's messages.

Task 2 uses your function from Task 1, and Task 3 the one from Task 2, so do them in order. Check does not accept `any` where a question should be.
