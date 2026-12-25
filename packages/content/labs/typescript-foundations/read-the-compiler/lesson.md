# Read the compiler

## What you will be able to do

Oakhollow Tea Company sells loose tea online from a small shop with a packing table at the back. Rafe wrote its order code in a hurry, in plain JavaScript, and you are its developer now. You know JavaScript, so this repo teaches what TypeScript adds: types, and a program that checks them. By the end of this issue you will be able to:

- run a TypeScript file, and ask the compiler what is wrong with it
- read a type error: where it is, what was promised and what was given
- fix a line that has two errors
- write lines of your own, and let the types say what a function needs

## The request from Imogen

> **Imogen:** Last night I gave Rafe's order sheet some types, because a guide told me to. It still tells Bryn to pack "NaN, Hearth Assam g". Bryn asked me which shelf NaN is on. Then I ran the other command and got a page of red. Can you find out what it wants?

All four tasks are in `src/order-sheet.ts`.

## A type is a promise

TypeScript is JavaScript with one addition: next to a name, you may write what kind of value it holds. That is a colon and a type:

```ts
const sconesSold: number = 18
```

`number` is any number and `string` is any text. The line promises that `sconesSold` holds a number. In a function, the parameters make promises too, and so does the result, after the round brackets:

```ts
function trayLabel(flavour: string, count: number): string {
  return `${count} ${flavour} scones`
}
```

Read it as: give me a text and a number, in that order, and you get a text back.

## Two programs read your file

**Node runs it.** It throws the types away and runs the JavaScript that is left. It never checks a promise, so a wrong file still runs, and still goes wrong:

```ts
const sconesBaked: number = '30'
console.log('With six more:', sconesBaked + 6)
```

`node src/scones.ts` prints `With six more: 306`. The `'30'` is text, and `+` glued the 6 to it.

**The compiler checks it.** It compares every value with every promise, and runs nothing. You start it with `npm run types`:

```
src/scones.ts:1:7 - error TS2322: Type 'string' is not assignable to type 'number'.

1 const sconesBaked: number = '30'
        ~~~~~~~~~~~
```

When every promise holds, npm prints the command it ran and the compiler says nothing. Silence is the good answer.

## How to read a type error

Take it in three parts:

1. **Where.** `src/scones.ts:1:7` is the file, line 1, character 7. The `~` marks show the spot.
2. **What.** `Type 'string' is not assignable to type 'number'` means: you gave text where a number was promised. "Assignable" means "allowed to go in".
3. **Which side is wrong?** Here the promise is right, because a count is a number. So you fix the value. Change the type instead, and the red goes away while the bug stays.

One line can have two errors:

```ts
const tray = { flavour: 'cheese', count: 12 }
trayLabel(tray.count, tray.flavor)
```

```
Argument of type 'number' is not assignable to parameter of type 'string'.
Property 'flavor' does not exist on type '{ flavour: string; count: number; }'. Did you mean 'flavour'?
```

First, a number landed in a parameter that wants text: the arguments are in the wrong order. Second, `tray` has no `flavor`. The message lists what `tray` does have, and guesses what you meant. Fix one, run the command again, and read what is left.

Two more you may meet as you write:

- `Expected 2 arguments, but got 1.` The call left something out. A note under the error names it.
- `A function whose declared type is neither 'undefined', 'void', nor 'any' must return a value.` In short: the function promised a result and has no `return`.

## Your work in this issue

Everything above `// Task 1` is right, so leave it. Run `node src/order-sheet.ts` to see the nonsense, then `npm run types` to see the reasons.

In Tasks 1 and 2 you fix a line. In Tasks 3 and 4 you write the code, and the types tell you what to pass. Keep `export` in front of each name: that is how Check finds it. Check reads each task by itself, so no task can use a value you made in another.
