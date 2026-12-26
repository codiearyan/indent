# The label that crashed the printer

## What you will be able to do

In the last issue the compiler did not know enough. This time it knew, it said so, and somebody told it to be quiet. When you are done you will be able to:

- explain what `as` and `!` do, and what they do not do
- give "not found" a place in a type
- answer for a missing value in the way each function needs
- guard an honest result type against the next person in a hurry

## The request from Petronella

> I print forty labels before every premiere. Yesterday I typed one number wrong, C-14 instead of C-41, and the printer stopped in the middle. No label for the wrong one, which I would understand, but none for any of the others after it either. Also, it cannot print a label for the velvet cape. The cape has no size. It is a cape.

Run `npm run demo`. One label works. The cape and the whole sheet end with `Cannot read properties of undefined`, and so does moving a costume that nobody has. `npm run types` has no complaints. Read the comment above `findCostume` in `src/costumes.ts`, and you know why.

## You are overruling the compiler

The theatre has a list of actors, and `find` looks for one:

```ts
type Actor = { name: string; seat?: string }

const actor = actors.find((a) => a.name === 'Otto')
actor.name // 'actor' is possibly 'undefined'.
```

`find` can come back with nothing, and its type says so: `Actor | undefined`. The compiler asks what you want to do about that. This is a real question, and there are two ways not to answer it:

```ts
const otto = actors.find((a) => a.name === 'Otto') as Actor
otto.seat!.length
```

`as Actor` says: treat this as an `Actor`. `!` says: this is not `undefined`. Both sound like checks, and neither is one. They are gone when the code runs. Nothing is looked at and nothing is converted. If Otto left the company, `otto` is still `undefined`, and the error comes later, in another place, on the evening of the premiere.

Sometimes you do know more than the compiler. But then you should be able to say why, in one sentence, and "it is always in the list" was true until somebody typed C-14.

## Honest types spread the question

Take the `as` away, let the function say `Actor | undefined`, and errors appear in places that were quiet before. That feels like a step back. It is the opposite: each of them is a place where the program would have crashed.

So do not answer them all in the same way. Ask what the person on the other side needs:

- Somebody asks for a name badge. "Nobody called Otto" on the badge is an answer they can use.
- Somebody wants to change a seat. They need to hear whether it worked. A `boolean` as the result is enough.
- A list of forty things should not stop for one of them.

After `if (!actor) return ...`, the compiler knows that the actor is there, and the rest of the function reads as before. For a part that may be missing, like the seat, ask about the part. `actor?.name` is handy too, but look at what it gives you: `undefined`, and a badge that says "undefined" is not an answer.

## Guarding a result type

You met `// @ts-expect-error` in the last issue: it expects the line under it to be refused. It works for functions as well. What must be refused is using the result without asking:

```ts
const found = findActor(actors, 'Otto')

// @ts-expect-error nobody asked whether the actor was found
found.name
```

If somebody puts the `as` back, that line compiles, and the comment is the error. The same happens when the result becomes `any`.

Then write the other half: after asking, the result must be good for something. A line inside `if (found) { ... }` that uses the actor shows that. Without it, a function that gives back `unknown` would pass your guard, and it would be useless to everybody.

## Two questions an interviewer asks

The answers are in this lesson. Give each in two or three sentences.

1. What does `value as User` do when the program runs?
2. A look-up function can find nothing. What are the ways to say so in its type, and what does the caller have to do in each?

For the second one, think of `undefined`, of `null`, and of throwing an error, which the type does not show at all.

## Your work in this issue

You start in `src/costumes.ts`, where `findCostume` has to admit something. Then you follow the errors to the labels and the rails. In `src/guard.ts` you write the lines that keep it that way. After each step, run `npm run types`, and `npm run demo` when it is quiet.
