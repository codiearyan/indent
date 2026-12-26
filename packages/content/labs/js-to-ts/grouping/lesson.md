# Sort things into groups

## What you will be able to do

Your list helpers keep the type of what goes in. The ones in this issue rearrange it: a list becomes two lists, a lookup, a count, or a group for each kind. By the end you will be able to:

- give back a fixed number of things, each with its own type
- keep keys of any type, and know what a plain object does to them
- type an object whose keys come from a callback, and that may not have all of them
- let the compiler show you the group that is not there

## The request from Odalys

> **Odalys:** On Tuesday the wall screen listed the planets, then the galaxies, and then it went black. It stayed black until Thursday. Two school classes thought it was the exhibit. I would like the screen back, please, also on nights without a nebula.

Nobody saw a nebula on Tuesday, so there was no group for it, and the line that read the group stopped the page. Wystan's comment says there is always a nebula. You end with that line.

## Exactly two

At the bike race, one function gives back the fastest and the slowest lap:

```ts
function fastAndSlow(times: number[]): [number, number] {
  return [Math.min(...times), Math.max(...times)]
}
const [fast, slow] = fastAndSlow([61, 58, 74])
```

`[number, number]` is a **tuple**: a list with a fixed length and a type for each place. With `number[]`, the compiler would let you ask for a third time that is never there.

Empty lists need a word too. Here nothing says what the inner lists will hold, so the compiler decides they stay empty for good:

```ts
const laps = [[], []]
laps[0].push(61)
```

```
error TS2345: Argument of type '61' is not assignable to parameter of type 'never'.
```

`never` is the type with no values. When you meet it while pushing into a list, give that list a type where you make it.

## What a plain object does to a key

In JavaScript, keys often go into an object: `seen[key] = true`. An object turns every key into text. Rider `7` and rider `'7'` become one rider, and an empty object already answers to a word like `toString`. That is why the compiler stops you when a key can be anything:

```
error TS2536: Type 'K' cannot be used to index type '{}'.
```

A `Set` and a `Map` keep a key as it is. Their types take what they hold: `Set<number>`, or `Map<number, Rider>` with the key first.

Does the key's type need a name? Only when it ties two places together, such as the callback and the result. A type parameter that appears once does nothing that `unknown` would not do.

## Keys that may be missing

Words that people type in belong in a `Map`, because one of them could be `constructor`. When the keys are a few words you know, a plain object is fine, and `Record` describes it:

```ts
type Jersey = 'yellow' | 'green' | 'white'
const wearers: Partial<Record<Jersey, string>> = { yellow: 'Oona' }
console.log(wearers.white.toUpperCase())
```

```
error TS18048: 'wearers.white' is possibly 'undefined'.
```

`Record<Jersey, string>` alone promises a wearer for every jersey. `Partial` makes each key optional, and then you have to deal with the missing one before you use it: with an `if`, or with `??` and something to use instead.

The keys can also come from the call. The type parameter then needs a limit, because not every type can be the key of an object. `extends` sets it:

```ts
function oneTeam<K extends string>(riders: K[], team: string): Partial<Record<K, string>> {
  const teams: Partial<Record<K, string>> = {}
  for (const rider of riders) teams[rider] = team
  return teams
}
```

`K extends string` says: any type, as long as it is text. When the callback can only give four words, `K` is those four words, and a fifth is refused.

## Your work in this issue

Run `node src/groups.js` first, and look at the comment at the bottom. Then fill in `src/groups.ts` in order. Each body you copy over meets the compiler at least once. Check accepts no `any` and no `as` here: say what an empty object or list will hold where you make it. `npm run types` checks your file, and `node src/groups.ts` runs it.

Newer JavaScript has an `Object.groupBy`. After Task 5 you can read its type, because you will have written it.
