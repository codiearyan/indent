# Objects in, objects out

## What you will be able to do

So far the helpers passed numbers and text around. A real program passes objects: a booking, a visitor, the totals of a night. In JavaScript you find out what is in one by printing it, or by asking Wystan. By the end of this issue you will be able to:

- write a type for an object, and mark what may be read but not changed
- give back a new object and leave the old one alone
- type a property that may be missing, and read past it with `?.` and `??`
- name the object a function gives back, so every way out of it has to match

## The request from Nerys

> **Nerys:** Ada Fenn asked for one more seat, so I added it. Now her booking is called B-12 *star*. Her ticket says B-12. The gate says there is no B-12. Ada is outside, in the rain, being very nice about it.

Wystan says the star was there to help.

## A type for the object

A type lists the properties and what each one holds. The examples here come from a small bike race:

```ts
type Rider = {
  readonly bib: number
  name: string
  laps: number
}
```

From now on a misspelt property is an error, where JavaScript would quietly give you `undefined`:

```
error TS2551: Property 'lap' does not exist on type 'Rider'. Did you mean 'laps'?
```

`readonly` means a property is given once, when the object is made. After that everybody may read it and nobody may write to it:

```
error TS2540: Cannot assign to 'bib' because it is a read-only property.
```

To find out what belongs in a type, read the function. Every `rider.something` in the body is a property the type needs.

## A new object, not a changed one

An object you are given is not yours. The caller still holds it, so writing to it changes it for them too. Make a new one with the spread, and write only what differs:

```ts
function withPenalty(rider: Rider): Rider {
  return { ...rider, laps: rider.laps - 1 }
}
```

`readonly` catches only the properties you mark. The compiler lets `rider.laps = 3` through, so the rest is up to you.

The result type is `Rider`, so what comes back can go anywhere a rider goes. When a function gives back an object of a new shape, name that shape as well:

```ts
type Finish = { name: string; minutes: number }
```

With `Finish` as the result type, every `return` has to give one. JavaScript helpers love a shortcut like `return 'Did not finish'`. Then the caller reads `.minutes` from a piece of text and gets `undefined`. Now the shortcut is refused where it is written:

```
error TS2322: Type 'string' is not assignable to type 'Finish'.
```

A list of riders is written `Rider[]`.

## Properties that may be missing

A `?` after the name says a property may not be there. It works for an object inside an object too:

```ts
type Entry = {
  name: string
  club?: { name: string; town?: string }
}
```

Some riders have no club, and a club may not have told you its town. Reading straight through is refused:

```
error TS18048: 'entry.club' is possibly 'undefined'.
```

JavaScript has two short answers, and the compiler follows both. `?.` stops and gives `undefined` when what is before it is missing. `??` gives what is after it when what is before it is `null` or `undefined`:

```ts
const town = entry.club?.town ?? 'Unknown town'
```

You could write `||` there. It also replaces `''` and `0`, which `??` keeps. Use `??` when you mean "missing".

You may know `!`, as in `entry.club!.town`. It tells the compiler to trust you, and the program still stops when there is no club. Check does not accept it here.

## Your work in this issue

Run `node src/bookings.js` first to see what Wystan's helpers print, star included. Then open `src/bookings.ts`. In each task you bring one function over, and write the types it needs right above it. Copy a body if you like, but read it as you go: in three of the four, the old code does something the new code should not.

`npm run types` lists what is left. Keep the names, and `export` in front of every function and type: that is how Check finds them.
