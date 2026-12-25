# One type, shared by files

## What you will be able to do

So far every issue was one file, and each type lived next to the code that used it. Real code is spread over many files, and two of them often need the same type. If each keeps a copy, the copies drift apart. In this issue one file describes an order and the others import it. By the end of it you will be able to:

- share a type from one file and import it in another
- say what Node erases, and why an import has to say that it is a type
- import a function that runs beside a type that does not
- change a type once and let the compiler find every line that has to follow

## The request from Bryn

> **Bryn:** Packing says an order has grams. Shipping says it has a weight. I have two files arguing about what an order is, and the courier charges us for both opinions. Can there be one order, please?

The tasks go through three files: `src/order.ts`, `src/packing.ts` and `src/shipping.ts`.

## Sharing a type

`export` in front of a type lets other files use it. Here is a bakery's `src/cake.ts`:

```ts
export type Cake = { flavour: string; layers: number }
```

And here is `src/oven.ts`, in the same folder:

```ts
import type { Cake } from './cake.ts'

export function bakeMinutes(cake: Cake): number {
  return 20 + cake.layers * 10
}
```

The name goes in curly braces, then comes the file. `./` means "in the same folder as this file", and the file name is written out whole. Leave out the `./` and the compiler looks for a package: `Cannot find module 'cake.ts' or its corresponding type declarations`. Leave out the ending and it says `Relative import paths need explicit file extensions`, and suggests `./cake.js`. Write `.ts` all the same: that is the file Node will look for.

Now both files are checked against the same `Cake`. Rename `layers` in `cake.ts` and the compiler points at the line in `oven.ts` that still says `layers`. With a copy in each file, both would compile.

## What Node erases

Why `import type`, and not just `import`? When Node runs a `.ts` file, it erases the types and runs what is left. It does this one file at a time, so it never looks into `cake.ts` to find out what a `Cake` is. A plain `import { Cake }` looks like the import of something that runs. Node keeps the line, looks for `Cake`, and finds that it was erased:

```
SyntaxError: The requested module './cake.ts' does not provide an export named 'Cake'
```

`npm run types` has a setting in this issue that finds it before Node does:

```
src/oven.ts:1:10 - error TS1484: 'Cake' is a type and must be imported using a type-only import when 'verbatimModuleSyntax' is enabled.
```

With `import type`, the whole line is erased. The editor does not have that setting, so it stays quiet. Go by the command.

## Importing something that runs

A function is still there when the file runs, so its import has no `type`:

```ts
import type { Cake } from './cake.ts'
import { bakeMinutes } from './oven.ts'

export function trayMinutes(cakes: Cake[]): number {
  return Math.max(...cakes.map((cake) => bakeMinutes(cake)))
}
```

Mark `bakeMinutes` as a type here and the compiler says so: `'bakeMinutes' cannot be used as a value because it was imported using 'import type'`.

A function and a type from the same file can share a line: `import { bakeMinutes, type Oven } from './oven.ts'`.

One thing surprises everybody once. To import something that runs, Node runs the whole file it comes from. If `oven.ts` prints something at the bottom, you see that line too when you run the file that imports it.

The types come along with the function: a call in any file is checked against them.

## Your work in this issue

Start in `src/order.ts` with the type and the function that makes an order. Then write one function in `src/packing.ts` and one in `src/shipping.ts`, each with its own import of `Order`. Task 4 goes back to `src/packing.ts` and imports the function you wrote for Task 3.

Put your imports at the top of the file, above the first task. `npm run types` checks all three files together, so an error in one may show up because of another. `node src/packing.ts` and `node src/shipping.ts` run what you wrote.
