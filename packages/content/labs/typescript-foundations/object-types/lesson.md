# The shape of an object

## What you will be able to do

A pair is fine until somebody asks what the second number was. An order at Oakhollow has an id, some tins, perhaps a gift note, and in code that is an object. In this issue you write functions that take objects and give them back. By the end of it you will be able to:

- write an object type, with each property and its type
- let a property be missing, and deal with it when it is
- protect a property that must never change
- give back a new object, and have the compiler check it is complete

## The request from Imogen

> **Imogen:** A customer sent me a photo of their packing slip. It says "note: undefined". They think it is a band. Also, an order changed its number halfway through packing last week, and we shipped it twice. I can live with one of these. Not both.

All four tasks are in `src/orders.ts`.

## An object type

It looks like an object, with a type where each value would be:

```ts
function trayLabel(tray: { flavour: string; count: number }): string {
  return `${tray.count} ${tray.flavour} scones`
}
```

A call that leaves a property out is now refused:

```
src/buns.ts:4:11 - error TS2741: Property 'count' is missing in type '{ flavour: string; }' but required in type '{ flavour: string; count: number; }'.

4 trayLabel({ flavour: 'cheese' })
            ~~~~~~~~~~~~~~~~~~~~~
```

The first type is what you passed, the second is what was asked for.

A property too many is fine when the object was made earlier: a tray that also has a `glaze` still has a flavour and a count. When you write the object right there in the call, though, an unknown property is most likely a typing mistake:

```
src/buns.ts:5:32 - error TS2561: Object literal may only specify known properties, but 'cuont' does not exist in type '{ flavour: string; count: number; }'. Did you mean to write 'count'?
```

An object type goes anywhere a type goes. After the round brackets, it is the shape your function promises to give back, and a `return` with a property missing is refused. With `[]` behind the closing brace, it is a list of such objects:

```ts
function flavoursOf(trays: { flavour: string; count: number }[]): string[] {
  return trays.map((tray) => tray.flavour)
}
```

## A property that may be missing

You know the question mark from parameters. After a property's name it means the same: this may not be there.

```ts
function topping(tray: { flavour: string; topping?: string }): string {
  return tray.topping.toUpperCase()
}
```

```
src/buns.ts:11:10 - error TS18048: 'tray.topping' is possibly 'undefined'.
```

So ask first. After `if (tray.topping === undefined) return 'PLAIN'`, the compiler knows that the rest of the function has a topping to work with.

It does not always warn you. A missing value inside a template literal is allowed, and prints the word `undefined`. Hence the band.

An empty text is another case the type cannot see. `''` is a string, so the compiler is content. Whether it counts as a topping is up to you.

## A property that never changes

`const` keeps a name on one object, but the inside of the object can still change. To protect that, put `readonly` in front of a property:

```ts
const batch: { readonly bakedAt: string; trays: number } = { bakedAt: '06:30', trays: 4 }
batch.trays = 5
batch.bakedAt = '07:00'
```

The second change is refused:

```
src/buns.ts:16:7 - error TS2540: Cannot assign to 'bakedAt' because it is a read-only property.
```

The promise belongs to the type it is written in. In a result type, it holds for whoever uses the object you give back.

It says nothing about the other properties. `batch.trays = 5` still changes the one batch that everybody shares. To leave it alone, make a new object: `{ ...batch, trays: 5 }` copies every property and replaces one.

## Your work in this issue

Open `src/orders.ts` and run `npm run types`. Task 1 takes an object, Task 2 one with a gap in it, Task 3 gives back a new one, and Task 4 turns a list of them into a parcel, with the function of Task 1. Run `node src/orders.ts` after each one.

That is the end of the first part. Tired of writing `{ tins: number; gramsPerTin: number }` twice? In the next issue, shapes get names.
