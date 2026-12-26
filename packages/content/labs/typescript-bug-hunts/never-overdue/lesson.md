# Nothing is ever overdue

## What you will be able to do

The deposits are right again, and Petronella has a new worry. According to the computer, every costume in town comes back on time. In this issue you will:

- find out what `any` really switches off
- write a type from the data you have, optional parts included
- let the compiler lead you to three bugs at once
- check a file from outside, so that a type about it is true

## The request from Petronella

> Fourteen years I have worked here, and there was never a week without somebody keeping a costume. Now the list of overdue hires has been empty since we changed the system. Harrowgill School had our donkey head for the play in January. It is March. I have seen it in the window of their gym. And the reminder letter I tried to print begins with "Dear undefined".

Run `npm run demo` on her hires. Nothing is overdue on the fourteenth, the letter is to nobody, and the list of phone numbers stops with an error. `npm run types` says nothing at all.

Open `hires.json` next to `src/hires.ts` and compare the names of the fields. When the file moved to the new system, some of them changed. The code never heard about it.

## What any switches off

`any` does not mean "could be anything". It means "do not look". Every field you read from it exists, every call is allowed, and what comes out is `any` again, so it spreads:

```ts
const props: any = JSON.parse('[{ "name": "Skull", "shelf": 4 }]')

props[0].place // undefined, and no error
props[0].place > 3 // false, and no error
```

The last line is why this kind of bug is so quiet. A comparison with `undefined` does not crash. It is `false`, every time. A test that is always false looks just like a week in which nothing happened.

`JSON.parse` gives back `any`, so this starts wherever a file or an answer from a server comes in. Say what you expect, and the questions come back:

```ts
type Prop = { name: string; shelf: number; note?: string }
```

`props[0].place` is now an error: `Property 'place' does not exist on type 'Prop'.` The `?` says that a prop can be without a note, and then the compiler wants to know what you do in that case: `Object is possibly 'undefined'.`

Look at more than one entry when you write such a type. The first one in a file is often the most complete.

## A type is not a check

There is a catch. `const props: Prop[] = JSON.parse(text)` compiles whatever is in the text, because `any` fits everywhere. The type is what you hope for. If the file changes its names again tomorrow, you are back where you started, with nicer types.

For data from outside there is `unknown`. It also takes any value, but it lets you do nothing with it until you have looked. A function that does the looking can tell the compiler what it found:

```ts
function isProp(value: unknown): value is Prop {
  return (
    typeof value === 'object' &&
    value !== null &&
    'name' in value &&
    typeof value.name === 'string' &&
    'shelf' in value &&
    typeof value.shelf === 'number'
  )
}
```

`value is Prop` is the result type. After `if (isProp(entry))`, the entry is a `Prop`. Two details trip people up: `typeof null` is `'object'`, so `null` needs its own question, and `Array.isArray(data)` is how you ask for a list. Also, the compiler believes this function. If you forget to ask about `shelf`, it will not tell you.

## Say where it went wrong

What do you do with an entry that fails? Skipping it is the worst choice, because then a costume disappears from the list and you have built the old bug again, by hand. Stop, and say which entry it is. "Entry 214 is not a prop" is a morning's work saved for whoever has to look for it.

## Two questions an interviewer asks

Say your answers out loud. You find both in this lesson.

1. What is the difference between `any` and `unknown`, and when do you use each?
2. An API answer has a type in your code. What does that type tell you about the answer that really arrives?

## Your work in this issue

Everything happens in `src/hires.ts`. You write the type of a hire and put it where every `any` is now. The compiler then leads you to what is broken, and in the last task you check the file as it comes in. Keep `hires.json` open beside it, and run `npm run types` after the first task: that is when it starts to talk.
