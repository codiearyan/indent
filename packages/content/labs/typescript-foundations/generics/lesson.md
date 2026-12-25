# One function for every type

## What you will be able to do

The first of a list is the first of a list, whether it is full of blends, weights or orders. This issue is about writing such a function once, and still having the compiler know what comes out. By the end of it you will be able to:

- write a function that works for any type and keeps it
- say what such a type must have, before you use it
- write a type with a blank in it, to be filled in later
- tell when a function does not need any of this

## The request from Bryn

> **Bryn:** Rafe's list code takes any list, I will give him that. But what comes out is "unknown". I took the first order off the pile and the compiler would not tell me how many tins were in it. I had it in my hand! I want back the same kind of thing I put in.

All four tasks are in `src/lists.ts`.

## One function, any type

Say the bakery wants the last item of a list. For scones, that is easy:

```ts
function lastOf(items: string[]): string | undefined {
  return items[items.length - 1]
}
```

Then someone wants the last oven temperature, a number. You could copy the function and change two words, and copy it again for trays. Or you could write `unknown[]`, which takes every list. But then `unknown` also comes out:

```
error TS2571: Object is of type 'unknown'.
```

That is the answer to `lastOf(['plain', 'cheese']).toUpperCase()`. Text went in, and the compiler forgot.

What you want to say is: "a list of *something* goes in, and the same *something* comes out". Give that something a name, in angle brackets after the function's name:

```ts
function lastOf<T>(items: T[]): T | undefined {
  return items[items.length - 1]
}
```

`T` is a **type parameter**. It is a blank, and each call fills it in. With `['plain', 'cheese']`, `T` is `string`. With `[180, 200]`, it is `number`. The compiler sees it from the list. A function with such a blank is called **generic**.

`T` can stand in a callback too:

```ts
function countWhere<T>(items: T[], test: (item: T) => boolean): number
```

Whatever is in the list is what `test` gets. That is the job of a type parameter: it ties two places together. When it appears only once, it ties nothing:

```ts
function trayNote<T>(item: T): string {
  return `On the tray: ${item}`
}
```

`item: unknown` says the same with less to read, so take that `T` out.

## What every T must have

Inside the function, `T` could be anything. `items.filter((item) => item.minutes > 20)` gets:

```
error TS2339: Property 'minutes' does not exist on type 'T'.
```

Fair enough: text has no minutes. Say what you need, with `extends`:

```ts
function overbaked<T extends { minutes: number }>(items: T[]): T[] {
  return items.filter((item) => item.minutes > 20)
}
```

This is a **constraint**. Now the body may read `minutes`, and a list of things without them is refused.

Why not just `items: { minutes: number }[]`? Because then only the minutes come out. With `T`, a scone that went in with a flavour still has its flavour.

## A type with a blank in it

A type alias can have a blank too:

```ts
type Batch<T> = { ok: true; baked: T[] } | { ok: false; burnt: number }

const scones: Batch<string> = { ok: true, baked: ['plain', 'cheese'] }
const ovens: Batch<number> = { ok: false, burnt: 12 }
```

`Batch<string>` is that type with `string` wherever `T` is. Here you fill in the blank yourself.

This one is a union of two shapes, like the ones you told apart by `kind`. Here `ok` does that job: `true` as a type allows only the value `true`. After `if (batch.ok)` you may read `baked`, and not before.

## Your work in this issue

Open `src/lists.ts`. The first task is one line of code and one new idea, so take your time over the idea. The second needs a constraint, the third a type with a blank, and the last puts a callback and a `T` together.

Run `npm run types` for your list of things to do. While a function is empty it gives back nothing, so the lines that use its result are refused too, with a word about `never`. `node src/lists.ts` prints the answers.
