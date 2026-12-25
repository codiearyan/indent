# Functions you pass around

## What you will be able to do

In JavaScript a function is a value. You pass one to `map`, or keep one in a variable. In TypeScript that value has a type. Write it down, and every function handed to your code is checked before it runs. By the end of this issue you will be able to:

- write the type of a callback
- give a function type a name, and use a list of them
- say how many values a callback gets, and why a question mark there is a trap
- write a function that makes other functions

## The request from Imogen

> **Imogen:** Friday was going to be ten percent off. Someone wrote the offer as a function, the function gave back the price as text, and the till asked a customer for NaN pounds. She had it in coins. I want to make up my own offers, and I want the silly ones turned away before the shop opens.

All five tasks are in `src/offers.ts`.

## The type of a function

A function type looks like an arrow function without a body: what goes in between the brackets, an arrow, then the type of what comes out.

```ts
function bakeTray(scones: number, bake: (scones: number) => string): string {
  return `Tray 1: ${bake(scones)}`
}

bakeTray(12, (scones) => `${scones} golden scones`) // 'Tray 1: 12 golden scones'
```

`bake` can be any function that takes a number and gives back text. The name inside the brackets is only a label; the types are what counts. A function that does not fit is refused where it is passed. `bakeTray(12, (scones) => scones * 2)` gets:

```
error TS2322: Type 'number' is not assignable to type 'string'.
```

Look at the arrow again: `scones` has no type there, and nobody complains. The compiler takes it from the type of `bake`. So write the type once, on the parameter, and every arrow you pass is typed for free.

A type you need more than once deserves a name:

```ts
type Topping = (scone: string) => string

const jam: Topping = (scone) => `${scone} with jam`
```

A list of them is `Topping[]`, and you go through it like any other list. Each item is a function you can call.

## How many values a callback gets

`map` passes three values to its callback: the item, its position and the whole list. Most callbacks use only the first, and that is fine. A function that takes fewer values fits a type with more, because JavaScript lets it ignore the rest.

So a callback type lists what your code *passes*, not what every callback uses. It is tempting to put a question mark on a value some callbacks skip:

```ts
function trayLine(flavour: string, write: (flavour: string, tray?: number) => string): string {
  return write(flavour, 7)
}

trayLine('cheese', (flavour, tray) => `${flavour}, tray ${tray + 1}`)
```

```
error TS18048: 'tray' is possibly 'undefined'.
```

The question mark says "I might not pass this one", so every callback has to be ready for nothing. But `trayLine` always passes a tray. Take the question mark away, and both kinds of callback fit.

## A function that gives back a function

A function can make another function and give it back. Its result type is then a function type, or the name of one:

```ts
function extraScones(extra: number): (ordered: number) => number {
  return (ordered) => ordered + extra
}

const bakersDozen = extraScones(1)
bakersDozen(12) // 13
```

There are two calls here. The first, `extraScones(1)`, bakes nothing. It gives you a function that remembers its `extra`. The second, `bakersDozen(12)`, gives you the number. You can write both in one go: `extraScones(6)(12)` is 18.

If you mix them up and give back the number too early, the result type catches it:

```
error TS2322: Type 'number' is not assignable to type '(ordered: number) => number'.
```

## Your work in this issue

Open `src/offers.ts` and run `npm run types`. The functions are empty, so the compiler complains about each call, and about the arrows passed in it too. Leave those arrows alone: they go quiet once your parameters have their types.

Start with the labels, then name a price rule and run a list of them. Task 5 uses that name again, together with the rules your Task 4 makes, so do the tasks in order. `node src/offers.ts` prints what your functions give back.
