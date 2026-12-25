# A name for a shape

## What you will be able to do

In the last issue you wrote the shape of an order right inside the brackets of a function. Fine, once. Twelve functions with twelve copies end up with twelve slightly different shapes. This part of the repo is about giving shapes names. By the end of this issue you will be able to:

- give a shape a name, and use the name wherever a type goes
- write an object shape as an interface
- put one named type inside another
- build a new shape on one you already have

## The request from Imogen

> **Imogen:** Rafe wrote down what an order line looks like in four functions. I compared them last night. No two agree, and one of them has a property called "teh". Can we write it down once, please, and spell it?

All five tasks are in `src/orders.ts`.

## Give the shape a name

A **type alias** is a name for a type: the word `type`, the name, `=` and the type itself.

```ts
type Tray = { flavour: string; count: number }

function trayLabel(tray: Tray): string {
  return `${tray.count} ${tray.flavour} scones`
}
trayLabel({ flavour: 'cheese' })
```

`Tray` now goes anywhere a type can: on a parameter, as a result, on a `const`, or in a list as `Tray[]`. When trays get a new property, you add it in one place, and the compiler shows every line that has to follow. Its messages use the name too:

```
src/scones.ts:6:11 - error TS2741: Property 'count' is missing in type '{ flavour: string; }' but required in type 'Tray'.
```

A name makes no new kind of value: any object with a flavour and a count is a `Tray`. Like a function, a type can have `export` in front, so other files can use it.

## An interface does the same job

For object shapes there is a second way to write it. An **interface** has no `=`, and its properties go straight into the curly braces:

```ts
interface Baker {
  name: string
  shift: string
  nickname?: string
}
```

What you know about object types still holds: `?` for a property that may be missing, `readonly` for one that stays put. You use the name in the same way too.

So which one? For an object, either is right. Most teams pick one. Only a type alias can name something that is not an object, such as `type Grams = number`. You will need that in the next issue.

One trap: two interfaces with the same name are quietly joined into one. Two type aliases with the same name are an error, `Duplicate identifier 'Tray'`.

## Shapes made of shapes

A property can have any type, and that includes a name you wrote:

```ts
type Oven = { name: string; maxTrays: number }
type Bake = { bakedAt: string; oven: Oven; trays: Tray[] }

const morning: Bake = { bakedAt: '06:30', oven: { name: 'Big oven' }, trays: [] }
```

The compiler checks the inner object as carefully as the outer one, and this oven is not a whole `Oven`:

```
src/scones.ts:17:43 - error TS2741: Property 'maxTrays' is missing in type '{ name: string; }' but required in type 'Oven'.
```

Sometimes you want a shape you already have, plus a little more. Copying it out works until the first one changes. Build on it instead. An interface says `extends`:

```ts
interface SpecialTray extends Tray {
  topping: string
}
```

A type alias joins two shapes with `&`, which means "both at once":

```ts
type GlazedTray = Tray & { glaze: string }
```

Both have a flavour and a count as well as the new property. So a special tray can go anywhere a plain tray can: `trayLabel` takes one without a word. The other way round is refused, since a plain tray has no topping.

## Your work in this issue

Open `src/orders.ts` and run `npm run types`: every error is a function that is still empty. Write the type first, then the function that uses it. The calls under each function show the names of the properties. `node src/orders.ts` prints what your functions give back.

Task 5 is made of the types from Tasks 1 and 2, so do them in order. Keep the names the tasks give and the `export` in front of each type and function: that is how Check finds them.
