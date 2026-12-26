# Three costumes, counted as one

## What you will be able to do

The last ticket is the strangest. The types are exact, nobody overruled the compiler, and there is no `undefined` anywhere. The numbers themselves are wrong. After this issue you can:

- say when a `number` stops being exact
- choose between `number`, `bigint` and text for an id
- count and compare with `bigint`, and read the errors it gives
- get a `bigint` into a JSON file and out again

## The request from Lionel

> We sewed the new tags into the costumes, the ones with eighteen digits. I put three tunics on an empty rail and scanned it. The scanner beeped for each of them. The computer says there is one costume on the rail. I counted again, with my finger, and it is three. Then I asked it for the next free tag, and it gave me the one just before the first tunic, which is in a bonnet.

Run `npm run demo` and compare the tags in the scan with the tags under "Read as". Look at the last digits.

## A number has room for about sixteen digits

A JavaScript `number` keeps some fifteen to sixteen digits. Up to `Number.MAX_SAFE_INTEGER`, which is `9007199254740991`, every whole number has its own place. Above that there are more numbers than places, and neighbours have to share one:

```ts
9007199254740993 // 9007199254740992
Number('9007199254740993') // 9007199254740992
```

Nothing warns you. There is no error, no `NaN`, and the type is `number`, which is true. The theatre's seats, prices and dates never come near this limit. Ids do: tags, tickets, card numbers, and the ids of many databases.

Once the digits are gone, they are gone. `BigInt(9007199254740993)` makes an exact copy of a number that was already wrong. So the text has to become the right kind of value in one step, with nothing in between.

## bigint, a whole number of any length

`BigInt('9007199254740993')` reads text into a `bigint`, digit for digit. In code you write one with an `n` after it: `5n`. It is a type of its own, and TypeScript keeps the two apart:

```ts
const ticket = 9007199254740993n
ticket + 1 // Operator '+' cannot be applied to types '9007199254740993n' and '1'.
ticket + 1n // 9007199254740994n
```

That is strict, and it is on your side: mixing them would mean rounding again. Some old friends only take numbers, `Math.max` among them. Comparing works as always, `<` and `>` included, so a loop finds what you are looking for.

Three things to know before they bite:

- `BigInt('')` is `0n`, not an error. An empty line in a file turns into a ticket with number zero.
- `[10n, 9n].sort()` stays as it is, because `sort` without a function compares text, and `'10'` comes before `'9'`.
- A function you give to `sort` has to answer with a `number`. `a - b` is a `bigint` here, so the compiler refuses it.

Should an id be a number at all? If you never calculate with it, text is the simplest honest type: nothing is lost, and no one adds two of them by accident. Thornwick does calculate, because the next tag is the highest one plus one. That is why you use `bigint` here.

## Out of the program and back

JSON has numbers and text, and no `bigint`. This compiles without a word and stops when it runs:

```ts
JSON.stringify([5n]) // TypeError: Do not know how to serialize a BigInt
```

Turning the values into numbers first would make the error go away, and the digits with it. Text is the way through. Every program that reads the file can take it, and nothing gets rounded on the way.

On the way back, remember the second ticket. `JSON.parse` gives `any`, and `any` fits every type you write. If the function says it gives back a list of `bigint`, the compiler believes you, even when what comes out is a list of text. No type will save you there. You have to turn it into what you promised.

## Two questions an interviewer asks

Try both before you look back.

1. Two ids are different in the database and equal in your code. What do you suspect, and how do you prove it?
2. Would you keep an id as a `number`, a `bigint` or a `string`? What decides it?

## Your work in this issue

In `src/tags.ts` you first read the tags without losing a digit. Then the compiler sends you from `src/demo.ts` to the functions that still expect numbers. At the end, `src/saved.ts` has to bring the tags through the night in a file, and there the compiler cannot help you. Run `npm run demo` often. This is a bug you see in the last digit.
