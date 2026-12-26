# A deposit of £NaN

## What you will be able to do

Thornwick Costume Hire rents costumes to amateur theatre groups, from pirate coats to donkey heads. Last month its code moved to TypeScript in one weekend. It compiles without an error, and it is still wrong in five places. You are the developer who gets the tickets. After this first one you will be able to:

- explain how a `NaN` gets past a compiler that is switched on
- make the compiler show you every place that forgot about a new value
- write a table that has to have an entry for every kind
- stop the next new value from being forgotten, even where nothing is a fair answer

## The request from Petronella

Petronella runs the counter. She does not trust screens.

> The Attic Company came in for a coat and two masks, and the screen asked them for a deposit of £NaN. They asked me whether that is more or less than last year. I took thirty pounds and wrote it on my hand. We only started with masks in February, so maybe it is that?

It is that. Run `npm run demo` and look at booking TH-118. The deposit is `NaN`, and so are the days before the costumes can go out again. Then run `npm run types`. It prints nothing: the compiler is happy.

So this ticket has two bugs. One is a missing price for masks. The bigger one is that nobody was told.

## The compiler only checks what you promised

Here is a price list for the theatre's bar at the interval. Cocoa is new:

```ts
type Drink = 'tea' | 'juice' | 'cocoa'

function price(drink: Drink) {
  switch (drink) {
    case 'tea':
      return 150
    case 'juice':
      return 200
  }
}
```

Nothing is wrong here, says the compiler. The function promised nothing, so it looked at the body and worked the result out: `150 | 200 | undefined`. With cocoa, no case fits, the function runs off its end and gives back `undefined`. That is what the code does, so that is its type.

Now make a promise. Write `: number` after the round brackets, and the same body is an error:

```
Function lacks ending return statement and return type does not include 'undefined'.
```

A result type is not a note for the reader. It is what the body is measured against.

And the `NaN`? `Number(undefined)` is `NaN`, and `NaN` plus anything stays `NaN`. Somebody who wraps a value in `Number()` to calm the compiler turns a clear error today into a strange number next month.

## A table that knows its keys

Look-up tables have the same hole. This one says how hot each drink is:

```ts
const degrees: { [drink: string]: number } = { tea: 80, juice: 5 }
```

The type says: ask for any word, and you get a number. That is not true, but you said it, so `degrees['cocoa']` is a number for the compiler and `undefined` when it runs.

`Record<Drink, number>` makes a better promise: an entry for each drink, and no others. Now the forgotten one is named:

```
Property 'cocoa' is missing in type '{ tea: number; juice: number; }' but required in type 'Record<Drink, number>'.
```

Then resist one habit. A `default` in the switch or a `?? 0` after the table makes the errors go away as well, for cocoa and for every drink somebody adds after it. A fallback is an answer to a question nobody asked you yet.

## When nothing is a fair answer

Which cup goes with a drink? Juice comes in a bottle, so for juice the answer is `undefined`, on purpose. The result type is `string | undefined`, and now running off the end is allowed again. The promise cannot help you.

For that there is `never`, the type no value has. After a case for each drink, nothing is left over, and what is left over can be given to a `never`:

```ts
default: {
  const forgotten: never = drink
  return forgotten
}
```

As long as each drink has its case, this line is fine and never runs. Add a drink and forget it here, and something is left over: `Type '"cocoa"' is not assignable to type 'never'.`

It only works when you write a case for juice too, one that says `return undefined`. That is the point. "No cup" becomes something you decided, and not something you forgot.

## Two questions an interviewer asks

Answer them out loud, in your own words. Both answers are in this lesson.

1. Your code compiles in strict mode and a customer still sees `NaN`. How can that happen?
2. A union gets a new member. How do you make sure every `switch` over it is looked at?

## Your work in this issue

You work in `src/deposits.ts` for the first two tasks and in `src/notes.ts` for the third. First you make the compiler see the bug, and then you fix it. In the third task you write a function that no new kind can slip past. `npm run demo` shows the bookings, and `npm run types` asks the compiler.
