# Build your own type tools

## What you will be able to do

In the last issue one type followed another. This time that is all you do: small types that take a type and give back a new one. TypeScript ships most of them ready made. Build them once yourself, and you can read any type you meet. By the end of this issue you will be able to:

- build a type from some or all of the properties of another
- ask a question about a type, and take a piece out of it
- let a type use itself, for things inside things
- compute names, such as `onBooking` from `booking`

## The request from Wystan

> **Wystan:** I found the booking typed out three times: once whole, once for the change form, once for the gate list. Nerys added an email to one of them. *One!* I spent nine years saying types were for people who cannot read code. I would now like more of them, please.

All five tasks are in `src/tools.ts`.

## Going through some of the names

A mapped type goes through every name with `keyof`:

```ts
type Rider = { readonly bib: number; name: string; team?: string }

type Texts<Shape> = { [Key in keyof Shape]: string }
```

`Texts<Rider>` is a rider on an entry form: the same properties, all text. The `readonly` and the `?` come along by themselves.

After `in` you can put any union of names, not only `keyof`:

```ts
type Flags<Names extends string> = { [Name in Names]: boolean }

const checks: Flags<'paid' | 'helmet'> = { paid: true, helmet: false }
```

## Asking a question about a type

A **conditional type** is a ternary for types. `infer` gives a name to a piece of what it finds:

```ts
type ItemOf<List> = List extends (infer Item)[] ? Item : never
```

Read it aloud: is `List` a list of something? Then call that something `Item`, and that is the answer. If not, the answer is `never`, the type no value has. So `ItemOf<number[]>` is `number`.

A type prints nothing, so how do you look at it? Give it a wrong value and read the message:

```ts
const look: ItemOf<number[]> = 'show me'
```

```
error TS2322: Type 'string' is not assignable to type 'number'.
```

Functions have pieces too. This takes out the first parameter:

```ts
type FirstOf<F> = F extends (first: infer First, ...rest: never[]) => unknown ? First : never
```

Why `never[]` for the parameters you do not care about? `unknown[]` asks for a function that accepts *anything* there, and one that wants a number says no. `never[]` asks for nothing, so every function says yes. When a tool answers `never` unexpectedly, look there first.

The answer may use the type itself. This one digs through lists of lists to the bottom:

```ts
type Deepest<List> = List extends (infer Item)[] ? Deepest<Item> : List
```

## Computing a name

A template literal works on types as it does on text, and `Capitalize` makes the first letter a capital:

```ts
type LapName<Name extends string> = `lap${Capitalize<Name>}`
```

`LapName<'fast' | 'slow'>` is `'lapFast' | 'lapSlow'`. In a mapped type, `as` gives each property a new name:

```ts
type Columns<Shape> = { [Key in keyof Shape as `rider_${Key}`]: Shape[Key] }
```

```
error TS2322: Type 'Key' is not assignable to type 'string | number | bigint | boolean | null | undefined'.
```

A property's name can also be a symbol, and that does not fit in text. `keyof Shape & string` keeps only the names that are text: `[Key in keyof Shape & string as ...]`. This `as` only renames. It switches no checking off, so here it is welcome.

## Your work in this issue

Open `src/tools.ts` and run `npm run types`: each missing type is an error on the lines that use it. Write it above them, with `export type`. Check does not accept the ready-made type of the same job, such as `Partial` in Task 1. Outside this issue, do use those: everybody knows them.

And with that, the helpers are done. You can take a JavaScript file, find out what its types really are, and rewrite it so a wrong call is refused before it reaches the hill. You can write the functions every codebase has, with types that hold. When no type fits, you can build one. Go and find a folder of your own.
