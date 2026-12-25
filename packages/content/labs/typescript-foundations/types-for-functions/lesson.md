# Types for functions

## What you will be able to do

The order form's values have types now. Next to it sits the price list, and it is empty: the courier charges by weight now, so Rafe deleted the old functions and left you his notes. This is the issue where you write functions whole: what goes in, what comes out, and everything between. By the end of it you will be able to:

- give a function's parameters their types
- write the type of what a function gives back, and say what that buys you
- let a call leave a value out, with a default or with a question mark
- write a whole typed function from a sentence of plain words

## The request from Imogen

> **Imogen:** Last week I called the label function without the size and printed forty labels that said "undefined g". Forty! I would like the code to stop me *before* the printer does.

All four tasks are in `src/pricing.ts`.

## Parameters need a type

A variable gets its value on the line that makes it, so the compiler can work out its type. A parameter gets its value from a call somewhere else, so the compiler cannot know, and it asks you:

```
src/scones.ts:1:20 - error TS7006: Parameter 'scones' implicitly has an 'any' type.

1 function trayPrice(scones, pencePerScone) {
                     ~~~~~~
```

`any` means "could be anything, do not check it". The compiler will not assume that without telling you. The answer is a colon and a type after each name:

```ts
function trayPrice(scones: number, pencePerScone: number) {
  return scones * pencePerScone
}
```

From now on every call is checked. `trayPrice('4', 90)` is refused, and so is `trayPrice(4)`.

## The type of the result

What a function gives back has a type too. It goes after the round brackets:

```ts
function trayPrice(scones: number, pencePerScone: number): number {
  return scones * pencePerScone
}
```

You may leave it out, and the compiler works it out from the `return` lines. Writing it is a promise the compiler holds the body to. Say one path through the function forgets to return:

```ts
function trayPrice(scones: number, pencePerScone: number): number {
  if (scones > 12) return scones * pencePerScone * 0.9
}
```

```
src/scones.ts:1:60 - error TS2366: Function lacks ending return statement and return type does not include 'undefined'.
```

The error is in the function, where the mistake is, and not at some call in another file. That is why every task in this issue asks for the result type.

A function that only does something, such as printing, gives nothing back. Its result type is `void`. If you see `void` in a message where you expected a value, the function probably prints its answer instead of returning it.

## Values a call may leave out

A parameter with a type is required. There are two ways to say it is not.

A **default** steps in when the value is missing, so inside the function there is always a number:

```ts
function trayCount(trays: number, perTray: number = 12): number {
  return trays * perTray
}
trayCount(3) // 36
```

A **question mark** says the value may simply not be there. Inside the function it is then a `number` or `undefined`, and the compiler makes you deal with both before you use it:

```ts
function trayNote(flavour: string, burnt?: number): string {
  if (burnt === undefined) return flavour
  return `${flavour}, ${burnt} burnt`
}
```

After that `if`, the compiler knows `burnt` is a number. Use a default when there is an obvious usual value, and a question mark when "not there" means something of its own. Both kinds go after the required parameters.

## Your work in this issue

Open `src/pricing.ts`. Run `npm run types` first: every error is a function you have not written yet, so the list of errors is your list of things to do. Write one function at a time, and watch the list get shorter. `node src/pricing.ts` prints what your functions give back.

Task 4 calls the functions of Tasks 1 and 3, so do them in order. Keep the names, the word `function` and the `export` in front of it: that is how Check finds them.
