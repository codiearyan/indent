# Lists and pairs

## What you will be able to do

Your functions took their values one at a time. At the picking desk nothing comes one at a time: a parcel is a list of tins, and an order is a list of pairs. In this issue you write the functions Bryn uses all day. By the end of it you will be able to:

- write the type of a list, going in and coming out
- write the type of a pair, with a type for each place
- write a list of pairs, and take each pair apart
- say what a list type leaves for you to check

## The request from Bryn

> **Bryn:** I put a 250 g tin and a 50 g tin in a box. The screen says the box weighs 25050 grams. I am strong, but I would have noticed. Please make it add numbers.

Rafe's code cut each product code into two pieces, and nothing said that the second was still text. All five tasks are in `src/picking.ts`.

## The type of a list

Write the type of one item, then an empty pair of square brackets:

```ts
function menuLine(flavours: string[]): string {
  return flavours.join(' and ')
}
```

Read `string[]` as "a list of text". The compiler points at any item that does not fit:

```
src/scones.ts:1:39 - error TS2322: Type 'string' is not assignable to type 'number'.

1 const traysBaked: number[] = [12, 12, '8']
                                        ~~~
```

You may also meet `Array<string>`. It means the same.

Inside a callback you need no types: `flavours.map((flavour) => ...)` already knows that `flavour` is text. A list that starts empty does need one. It holds nothing the compiler could learn from, so when a callback fills it later, you may read this:

```
src/scones.ts:4:9 - error TS7034: Variable 'bad' implicitly has type 'any[]' in some locations where its type cannot be determined.
```

Say what it will hold on the line that makes it: `const bad: number[] = []`.

## A pair is not a list

Sometimes a function gives back two things at once, in a short array:

```ts
function tray(flavour: string, count: number) {
  return [flavour, count]
}
const [flavour, count] = tray('fruit', 12)
```

The compiler works out the result as `(string | number)[]`. The `|` reads "or": a list of any length, in which every item is text or a number. So `count * 2` is refused, because `count` might be the flavour.

A **tuple** has a type for each place:

```ts
function tray(flavour: string, count: number): [string, number] {
  return [flavour, count]
}
```

Now `flavour` is text, `count` is a number, and there is no third place to read:

```
src/scones.ts:20:36 - error TS2493: Tuple type '[string, number]' of length '2' has no element at index '2'.
```

Your `return` is held to it too. A `string[]` is refused there, because it "may have fewer" items than the two you promised.

A list of pairs is the type of one pair with `[]` behind it. Take each pair apart where you use it:

```ts
function hasFruit(trays: [string, number][]): boolean {
  return trays.some(([flavour, count]) => flavour === 'fruit' && count > 0)
}
hasFruit([['cheese', 12], ['fruit', 6]]) // true
```

A tuple suits two or three values whose order is obvious. Nobody remembers what the fourth place was for, so then an object is kinder. Objects are the next issue.

## What a list type does not say

`string[]` says what each item is. It does not say how many there are, and none is a perfectly good number of them:

```ts
function firstOut(flavours: string[]): string {
  return flavours[0]
}
firstOut([]) // undefined
```

No error, and Node gives you `undefined` where the type promised text. `Math.max(...[])`, the largest of no numbers at all, is just as sly: it gives `-Infinity`, which counts as a number.

The compiler will not remind you of the empty list, so ask yourself each time. Often the answer comes by itself, as with `join`. Sometimes it needs a line of its own.

## Your work in this issue

Open `src/picking.ts` and run `npm run types`. Tasks 1 and 2 take a list, Task 3 gives back a pair, Task 4 takes a list of pairs, and Task 5 goes from a list to a pair. Run `node src/picking.ts` after each one to see the result.

Keep the names, the word `function` and the `export`, so Check finds them.
