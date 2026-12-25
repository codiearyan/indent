# Make the compiler strict

## What you will be able to do

In every issue so far the compiler was as strict as it gets. Somebody decided that for you, in the settings, and in another project somebody may have decided the opposite. In this last issue you find a stock count whose checks are switched off, and you switch them on, one at a time. By the end of it you will be able to:

- read and change the settings in a `tsconfig.json`
- say what `noImplicitAny` and `strictNullChecks` catch
- read a value that was thrown
- go one step past `strict`, with `noUncheckedIndexedAccess`

## The request from Bryn

> **Bryn:** The count sheet told me to order NaN tins of Frost Sencha. I rang the supplier and he asked how to spell it. Rafe says the code compiles without a single error. I would like to know who he bribed.

He bribed `tsconfig.json`. The tasks are there and in `src/stock.ts`.

## The settings file

A `tsconfig.json` holds the compiler's settings, so nobody has to type them into a command:

```json
{
  "compilerOptions": {
    "target": "es2022",
    "strict": false
  },
  "include": ["src"]
}
```

Each setting is a name in double quotes, a colon and a value, with a comma before the next one. A name with a typo is not ignored: `Unknown compiler option 'noImplicitAnys'`. `true` has no quotes.

`strict` is one switch for a group of checks. Rafe turned it to `false`, and they all went off. A check named on a line of its own wins over `strict`, so you can bring them back one by one.

## Two checks Rafe switched off

With **`noImplicitAny`** off, a parameter without a type quietly becomes `any`, and a typo inside goes through:

```ts
function perGuest(cake, guests) {
  return cake.slice / guests
}
```

It compiles, and gives `NaN`, because the property is `slices`. Switch the check on and the compiler asks:

```
src/cakes.ts:3:19 - error TS7006: Parameter 'cake' implicitly has an 'any' type.
```

Write the type, and it finds the typo by itself.

With **`strictNullChecks`** off, `undefined` fits in every type, and nobody warns you about a value that is not there:

```ts
function trayPrice(prices: Map<string, number>, flavour: string): number {
  const pence = prices.get(flavour)
  return pence * 12
}
```

Switched on:

```
src/cakes.ts:8:10 - error TS18048: 'pence' is possibly 'undefined'.
```

The result type has to be honest too. A function that sometimes gives back `undefined` can no longer promise `string`: `Type 'undefined' is not assignable to type 'string'`.

## The rest of strict, and one step more

With `strict` on, the whole group is on. You will meet one more of its checks today. JavaScript can throw anything, not only an `Error`, so what a `catch` receives is `unknown`:

```ts
try {
  lightOven()
} catch (error) {
  console.log(error.message)
}
```

```
error TS18046: 'error' is of type 'unknown'.
```

`instanceof` narrows it, the way `typeof` does for text and numbers. Inside `if (error instanceof Error)`, `error.message` is there to read.

One useful check is not part of `strict`. A list of text gives you `string` for any position, also for one past its end:

```ts
const flavours = ['lemon', 'plum']
console.log(flavours[7].toUpperCase())
```

It compiles, and Node stops with an error. With **`noUncheckedIndexedAccess`** on, an item read by its position may be `undefined`, and the compiler says `Object is possibly 'undefined'`. It does not connect the length of a list with its items, so checking `flavours.length` first is not enough. Read the item into a `const` and check that.

## Your work in this issue

Each task names one setting. Switch it on in `tsconfig.json`, write the function in `src/stock.ts`, and run `npm run types`. In Task 1, write the function without types first, to see how quiet the compiler can be. Leave the settings on when you move on.

Go by what `npm run types` prints. The editor does not read your `tsconfig.json`, so its underlines may disagree.

This is the last issue of the repo. You can now read what the compiler says, type values, functions, lists and objects, check data you do not trust, build types from other types, and choose how strict all of it is. The natural next repo is "From JavaScript to TypeScript", where you take working JavaScript and turn it into this, one file at a time. Bryn has framed the sheet with the NaN tins.
