# One of a few kinds

## What you will be able to do

Every type so far was one thing: a number, some text, an object. Real values are often one of a few. An order ref is a number or text. A zone is one of three words, and if you just call it `string`, the compiler is happy with 'Lcoal'. By the end of this issue you will be able to:

- write a union type, for a value that is one kind or another
- use exact words as a type
- join object shapes that need different things into one type
- write functions that can only give back what the shop really uses

## The request from Bryn

> **Bryn:** Somebody typed Local with a capital, and the parcel for two streets away was charged as Europe. I could have thrown it there. Also, a locker parcel went out without a locker number, so now it is a parcel in a van. Can the code refuse this stuff?

All four tasks are in `src/delivery.ts`.

## One kind or another

A **union type** joins types with `|`, read as "or". A value fits when it fits any one of them:

```ts
function trayTag(tray: number | string): string {
  return `Tray ${tray}`
}
trayTag(4)
trayTag('B')
```

Inside the function you may only do what works for every member. A template literal is fine with both. `tray.toUpperCase()` is refused, because a number has no such method. How to find out which one you have is the next issue.

Mind the brackets when a union goes into a list. This says "text, or a list of numbers":

```ts
const trays: string | number[] = [4, 'B']
```

```
src/trays.ts:7:7 - error TS2322: Type '(string | number)[]' is not assignable to type 'string | number[]'.
```

The message even holds the type you wanted: `(string | number)[]`.

## Exact words as types

A word in quotes can be a type. It allows exactly that text and nothing else. Join a few with `|` and you have a list of the words you allow:

```ts
type Flavour = 'cheese' | 'fruit' | 'plain'

function sconePrice(flavour: Flavour): number {
  if (flavour === 'chese') return 250
  return 200
}
sconePrice('Cheese')
```

Now a typo is an error, inside the function and at the call:

```
src/trays.ts:12:7 - error TS2367: This comparison appears to be unintentional because the types 'Flavour' and '"chese"' have no overlap.
src/trays.ts:15:12 - error TS2345: Argument of type '"Cheese"' is not assignable to parameter of type 'Flavour'.
```

"No overlap" is the compiler's way of saying that this can never be true.

`sconePrice` ends in a plain `return`. Give every word an `if` of its own, and you read `Function lacks ending return statement` again. The last word needs none.

With `Flavour` as the result type, every `return` has to give one of the three words.

A value typed as `string` does not fit a `Flavour`, even when it holds `'fruit'`. The compiler goes by the type. A `let choice = 'fruit'` counts as `string` too, so write `let choice: Flavour = 'fruit'`.

## A union of shapes

A union can join object shapes. Give each shape a property with its own exact word:

```ts
type BakeOrder =
  | { kind: 'scones'; count: number }
  | { kind: 'cake'; message: string }
  | { kind: 'loaf' }

function birthdayCake(name: string): BakeOrder {
  return { kind: 'cake' }
}
```

A value has to fit one shape whole: the kind, and everything that kind needs. This cake has nothing written on it:

```
src/trays.ts:23:3 - error TS2322: Type '{ kind: "cake"; }' is not assignable to type 'BakeOrder'.
  Property 'message' is missing in type '{ kind: "cake"; }' but required in type '{ kind: "cake"; message: string; }'.
```

You could write one shape with a `count?` and a `message?` instead. It would allow a loaf with a message, and a cake without one. With a union, those cannot be written at all.

One trap: return the object straight away, as above. In a `const` with no type, its kind counts as any text, which does not fit.

## Your work in this issue

Open `src/delivery.ts` and run `npm run types`: every error is a function that is still empty. Write the type first, then the function that uses it. `node src/delivery.ts` prints what your functions give back.

Keep the names the tasks give and the `export` in front of each type and function: that is how Check finds them. And misspell a word on purpose once. Watching the compiler catch it is the best part.
