# Types that follow other types

## What you will be able to do

One habit is left to break: writing the same shape twice. A second type that is "the same as Tin, but..." is a copy, and it stays as it was when the first one changes. In this issue you make types out of other types, so they change together. By the end of it you will be able to:

- turn the property names of a type into a type, and read the type of one property
- make every property of a type optional
- keep some properties of a type, or all but some
- type an object that needs an entry for every member of a union

## The request from Imogen

> **Imogen:** We start selling 500 g tins in spring. The last time we added a size, Rafe changed the tin and forgot the three copies of it. For a week the stock form told me, very politely, that my own tins did not exist. I would like to change a tin once.

All five tasks are in `src/catalogue.ts`.

## Names and types of properties

A bakery wants to know whether two cakes have the same flavour, the same price, or the same anything:

```ts
type Cake = { flavour: string; layers: number; tier: 1 | 2 | 3; price: number }

function isSame(a: Cake, b: Cake, field: string): boolean {
  return a[field] === b[field]
}
```

```
src/cakes.ts:4:10 - error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type 'Cake'.
```

Any text fits in `string`, and a cake has no `'colour'`. `field` should only take the names a cake has. **`keyof`** makes that type:

```ts
type CakeField = keyof Cake // 'flavour' | 'layers' | 'tier' | 'price'
```

Typed by hand, that union is right until somebody adds a property to `Cake`.

Square brackets read the type of one property, the way they read a value in JavaScript:

```ts
type Tier = Cake['tier'] // 1 | 2 | 3

function candles(tier: Tier): number {
  return tier * 4
}
```

`candles(4)` is refused: `Argument of type '4' is not assignable to parameter of type '1 | 2 | 3'`. When a cake gets a fourth tier, it is fine.

## Most of a type

TypeScript comes with generic types that take a type and give you a changed one.

**`Partial<Cake>`** is a cake with a question mark on every property. It fits when someone gives you a few properties and you cannot know which:

```ts
function wishText(wish: Partial<Cake>): string {
  return `${wish.flavour ?? 'any flavour'}, ${wish.layers ?? 'some'} layers`
}

wishText({ flavour: 'plum' }) // 'plum, some layers'
```

A name a cake does not have is still refused.

**`Pick`** keeps the properties you name. **`Omit`** keeps all the others:

```ts
type BoxLabel = Pick<Cake, 'flavour' | 'tier'>
type CakeForm = Omit<Cake, 'price'>
```

Choose by what the type means. A box label shows two things, whatever else a cake gets later: `Pick`. The order form asks for everything about a cake except the price, new properties included: `Omit`. Mix them up and both compile today. They go wrong on the day `Cake` changes.

One warning. `Pick` refuses a name that is not there. `Omit` does not: `Omit<Cake, 'prise'>` leaves nothing out and says nothing.

## An entry for every one

**`Record<Tier, string>`** is an object with a key for each tier and text for each value:

```ts
const boxes: Record<Tier, string> = { 1: 'small', 2: 'tall' }
```

```
error TS2741: Property '3' is missing in type '{ 1: string; 2: string; }' but required in type 'Record<1 | 2 | 3, string>'.
```

None may be missing, so `{}` is refused too. In return, `boxes[tier]` is always text, and the day a tier is added the compiler walks you to every table that forgot it.

## Your work in this issue

Open `src/catalogue.ts`. `Tin` at the top is the only place where a tin is written out by hand. Task 5 uses the `Size` you make in Task 2. Put `export` in front of every type and function: that is how Check finds them.

`npm run types` shows what is left, and `node src/catalogue.ts` what your functions give back. Check adds a property and a size to a `Tin` of its own, as Imogen will in spring. A copy written by hand does not survive that.
