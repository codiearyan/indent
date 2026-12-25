# Which kind is it

## What you will be able to do

In the last issue you wrote types that allow a few kinds of value. That was the easy half: now somebody hands you such a value and you have to use it. Finding out which kind it is, in a way the compiler can follow, is called **narrowing**. By the end of this issue you will be able to:

- ask which kind of value you hold, with `typeof`, `in` and `===`
- say what the compiler knows inside a branch, and after it
- keep a real 0 apart from a value that is not there
- write a `switch` where a forgotten kind is an error

## The request from Bryn

> **Bryn:** The shelf label told a customer we were sold out of Frost Sencha. We have a wall of it. I just had not counted it yet! And when Imogen finds us a new courier, I want the code to tell me what to change. Last time it was a parcel that told me, from Belgium.

All four tasks are in `src/packing.ts`.

## Ask what type it is

A union lets you do only what every kind in it allows. `if (tray.length > 0)` looks like a test for text, but it already uses the value as text:

```
src/trays.ts:2:12 - error TS2339: Property 'length' does not exist on type 'string | number'.
  Property 'length' does not exist on type 'number'.
```

`typeof` works on anything, and gives you the type as a word:

```ts
function trayTag(tray: number | string): string {
  if (typeof tray === 'string') return tray.toUpperCase()
  return `Tray ${tray.toFixed(0)}`
}
```

The compiler reads the `if` along with you. Inside that branch, `tray` is a `string`. The branch returns, so after it only `number` is left.

## Ask what is there

For every object `typeof` says `'object'`, whatever its shape. So for shapes you ask whether a property is there. `in` does that without reading it:

```ts
type Scones = { flavour: string; count: number }
type Cake = { flavour: string; message: string }

function icing(bake: Scones | Cake): string {
  if ('message' in bake) return bake.message
  return 'No icing'
}
```

And when a value may be missing altogether, compare it with `===`. Say the oven's thermometer gives `null` when it is switched off:

```ts
function ovenText(degrees: number | null): string {
  if (degrees === null) return 'No reading'
  if (degrees < 50) return 'Cold'
  return `${degrees} degrees`
}
```

Leave the first line out, and you get:

```
src/oven.ts:2:7 - error TS18047: 'degrees' is possibly 'null'.
```

It is tempting to write `if (!degrees)`. The compiler is happy, and it is wrong: 0 is falsy too, so an oven at 0 degrees has "no reading". Ask for `null` by name.

You may also meet `degrees!`. The `!` tells the compiler to stop worrying about `null`. It checks nothing, so Check does not accept it here.

## One branch for every kind

When each shape has a `kind`, ask for that. A `switch` compares one value with several, and in each `case` the compiler knows the shape:

```ts
type Bake =
  | { kind: 'scones'; count: number }
  | { kind: 'cake'; message: string }
  | { kind: 'loaf' }

function bakeText(bake: Bake): string {
  switch (bake.kind) {
    case 'scones':
      return `${bake.count} scones`
    case 'cake':
      return `Cake saying ${bake.message}`
    case 'loaf':
      return 'One loaf'
  }
}
```

Nothing comes after the last `case`: the compiler sees that every kind returns. Forget the loaf, or add a fourth kind to `Bake` next month, and that is no longer true:

```
src/bakes.ts:6:32 - error TS2366: Function lacks ending return statement and return type does not include 'undefined'.
```

It reads like a complaint about `return`. It means: there is a kind you have not handled. A `default` that returns something would take that kind in silently, and you would hear it from Belgium.

A row of `if`s does not get this help. It wants a last `return` even when you named every kind, so use a `switch`.

## Your work in this issue

Open `src/packing.ts` and run `npm run types` for your list of things to do. Leave the shapes at the top as they are. Write one function at a time, and run `node src/packing.ts` to see what it gives back.

Task 4 calls the function of Task 1. Keep the names and the `export` in front of each function: that is how Check finds them.
