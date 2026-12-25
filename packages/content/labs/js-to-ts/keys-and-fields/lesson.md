# Work with any field

## What you will be able to do

Wystan's field helpers work on any field of any list: you pass its *name*. Plain JavaScript takes any name, also a wrong one. In this issue the names become part of the types. By the end of it you will be able to:

- accept only names of fields a thing really has
- give back the type of the one field that was asked for
- demand something of that field, such as "it must hold text or a number"
- tell a fair cast from a lie

## The request from Odalys

> **Odalys:** On Friday I pinned up the guest list without the email addresses, as one should. On Saturday it rained, and I could not tell a single guest, because the addresses were gone. Gone from the bookings! I asked for a list, not for a bonfire.
>
> **Wystan:** The list was correct.

All four functions are in `src/fields.js`. You write them in `src/fields.ts`.

## The name of a field is a type

Here is a rider in a bike race, and a function that reads any field:

```ts
type Rider = { bib: number; name: string; lapSeconds: number; team?: string }
const marit: Rider = { bib: 7, name: 'Marit', lapSeconds: 412 }

function read<T>(item: T, key: keyof T): T[keyof T] {
  return item[key]
}
const bib: number = read(marit, 'bib')
```

`keyof T` is the union of the field names of `T`, so `read(marit, 'bbi')` is refused. The last line is refused too:

```
error TS2322: Type 'string | number | undefined' is not assignable to type 'number'.
```

`T[keyof T]` means "what *some* field holds". The function forgot which one you asked for. Give the key a type parameter of its own, and it remembers:

```ts
function read<T, K extends keyof T>(item: T, key: K): T[K] {
  return item[key]
}
```

Now `K` is exactly `'bib'` in that call, and `T[K]` is what `bib` holds: a number.

## Ask something of that field

You can add up `lapSeconds`, but not `name`. `keyof T` lets both in, so the compiler stops the sum itself:

```
error TS2365: Operator '+=' cannot be applied to types 'number' and 'T[K]'.
```

So start from the key, and say what each item must hold under it. `Record<K, number>` is an object with a number under every name in `K`:

```ts
function total<K extends string, T extends Record<K, number>>(items: T[], key: K): number {
  let sum = 0
  for (const item of items) sum += item[key]
  return sum
}
```

`total(riders, 'name')` is now refused, and so is a field that may be missing. A rider can have any other fields: only the one you name has to fit.

## Some of the fields, and when a cast is fair

Two built-in types cut an object type down. `Pick<Rider, 'bib' | 'name'>` keeps only those fields. `Omit<Rider, 'team'>` keeps all but that one.

Objects are often filled in a loop, and there the compiler gets stuck:

```ts
type Lap = 'first' | 'second' | 'last'

function noTimes(laps: Lap[]): Record<Lap, number> {
  const times = {}
  for (const lap of laps) times[lap] = 0
  return times
}
```

```
error TS2739: Type '{}' is missing the following properties from type 'Record<Lap, number>': first, last, second
```

It does not follow the loop that fills the object. You may know better, and `{} as Record<Lap, number>` says so. A cast is fair when three things are true:

- you know something the compiler cannot work out
- the lines right beside it make it true
- it covers one value, in one place

This one is only as true as the list it gets: leave out `'last'`, and the type is wrong. And `marit as Pick<Rider, 'bib'>` changes nothing about the rider: print it, and the name is still there. **A type says what you may read. It never takes a field off an object.**

The reverse happens too: a function can change the object it was given, and its types will not say so.

## Your work in this issue

Run `node src/fields.js` first. Some of what it prints is wrong, and Node says nothing about it. Then open `src/fields.ts` and bring the functions over from the top.

In two of them the compiler stops Wystan's body. In one it lets a bug straight through, so run your file as well as `npm run types`.
