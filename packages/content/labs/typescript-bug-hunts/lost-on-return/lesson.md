# Returned, but not on the rail

## What you will be able to do

This ticket has no `any` and no missing price. The types are all there, and they are true. They are just too wide to be of any use. You will learn to:

- give a value a type of exactly the words it can be
- explain why the compiler forgets which word a variable held
- find a spelling mistake that has been in the code for weeks
- write lines that prove a type refuses what it must refuse

## The request from Lionel

Lionel looks after the rails and mends what comes back torn. He also did the move to TypeScript, in one weekend, with a cold.

> Eleven costumes came back on Saturday. I hung them up myself. Petronella says the computer has none of them to hire out, so she sent a wizard home without a cloak. And my mending list is empty, which has not happened since 1998. I checked the code and there is not one red line in it. Did somebody steal the costumes from the computer?

Run `npm run demo`. A cloak goes out and comes back whole, a crown comes back torn, and there is a pair of new boots. Then nothing is ready to hire, and nothing needs mending. Read the status of the cloak slowly.

## Text is a very big type

The lights in the theatre have three settings. If a function takes `light: string`, it takes `'full'`, and also `'ful'`, `'FULL'` and the whole text of Hamlet. The compiler cannot see a typing mistake, because for a `string` there is no such thing.

Say which words there are, and it can:

```ts
type Light = 'off' | 'dimmed' | 'full'

const stage: Light = 'dimed'
```

```
Type '"dimed"' is not assignable to type 'Light'. Did you mean '"dimmed"'?
```

It also reads your comparisons. `light === 'black'` could never be true, so the compiler says that the two types `have no overlap`. With a `string` that line would sit there for years and quietly say no.

## Why the compiler forgets the word

Now something that surprises everybody once:

```ts
let tonight = 'full'
setLight(tonight) // Argument of type 'string' is not assignable to parameter of type 'Light'.
```

You can see that it is `'full'`. The compiler can see it too. But `tonight` is a `let`, so another line may put something else in it, and the compiler gives it the type that leaves room for that: `string`. This is called widening. With `const tonight = 'full'` it stays `'full'`, because nobody can change it.

Fields of an object widen as well, even when the object is a `const`, because its fields can still change:

```ts
const lamp = { name: 'Left', light: 'full' }
setLight(lamp.light) // the same error
```

You will meet people who write `tonight as Light` here. That silences the error and checks almost nothing. Say the type where the value is made: `let tonight: Light = 'full'`. From then on, every word that goes into `tonight` is checked, typing mistakes included. A whole object can get its type the same way. If it should never change at all, `as const` after it keeps the exact words. Despite its name, that one is safe: it claims nothing the compiler cannot see.

## A test for a type

Your type is right today. Then somebody in a hurry gets an error, adds one more word to the union, and the error is gone. How would you notice?

A test cannot tell you, because types are gone when the code runs. The compiler can. A comment turns an error into something you ask for:

```ts
// @ts-expect-error the theatre has no such light
export const wrong: Light = 'black'
```

As long as the line under it is refused, all is quiet. The day it compiles, the comment itself is the error: `Unused '@ts-expect-error' directive.` So you write down what the type must refuse, and beside it, without the comment, what it must allow. Both halves count. A type that refuses everything would pass the first half with top marks.

Use this comment for that and nothing else. Over a line of real code it hides a bug, just like `any`.

## Two questions an interviewer asks

Both answers are above. Try them without looking.

1. Why does `let x = 'a'` have another type than `const x = 'a'`?
2. How do you test that a type refuses a wrong value?

## Your work in this issue

The first two tasks are in `src/costumes.ts`: you name the three words, and then you go where the compiler sends you. In the third you write `src/guard.ts`, a file that only the compiler ever reads. `npm run types` is your most important command here. The demo tells you when the costumes are back.
