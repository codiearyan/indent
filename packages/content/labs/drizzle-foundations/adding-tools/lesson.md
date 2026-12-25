# Adding tools

## What you will be able to do

The tools table can be read, but so far only the demo puts rows in it. In this issue your code writes. By the end you will be able to:

- let a table fill in what nobody typed, and choose who fills it in
- add a row and get back exactly what the database kept
- add a whole list in one statement

## The request from Odile

There is a box of new cards on the desk: a leaf blower, a bench vice and a belt sander.

> **Odile:** When I add a tool I want its number straight away, because I write it on the sticker. And the new cards say more than the old ones. Marek wants to know whether a tool works, he scribbles things like "blade loose" on them, and I want the day it came in. But nearly everything works and most tools have no note, so please don't make me type that every time.

So a card has three new parts, and a tool can still be added with only a name, a kind and a deposit. Something has to supply the rest.

## Three ways to be left out

Take the post room of an office, where parcels wait to be picked up:

```ts
export const parcels = sqliteTable('parcels', {
  id: integer().primaryKey(),
  addressee: text().notNull(),
  fragile: integer({ mode: 'boolean' }).notNull().default(false),
  remark: text(),
  arrivedAt: text()
    .notNull()
    .$defaultFn(() => new Date().toISOString())
})
```

You can add a parcel with only an addressee. Each other column has its own answer to a missing value.

**Nothing.** `remark` has no `notNull()`, so it can be `null`: we do not know, or there is nothing to say. In TypeScript it is `string | null`, and you have to think about both.

**A default in the database.** `default(false)` becomes part of the table itself, as `DEFAULT false`. Every program that adds a parcel gets it, even one that has never heard of Drizzle. It suits a value that is always the same.

**A default in your code.** `$defaultFn` takes a function, and Drizzle calls it for every row it adds without that value. The table knows nothing about it. It suits a value that has to be worked out each time, such as the time right now. Here `toISOString()` gives `2026-05-12T09:30:00.000Z`. The first ten signs of that are the day.

Do not write `default(new Date().toISOString())`. That works out one moment, when drizzle-kit makes the table, and the table keeps that moment for good.

SQLite has no column for true and false. It keeps 0 and 1, and `{ mode: 'boolean' }` asks Drizzle to translate in both directions.

## The type of a new row

A row you read has every column. A row you are about to add does not need them all. Those are two types, and the table knows both:

```ts
type Parcel = typeof parcels.$inferSelect
type NewParcel = typeof parcels.$inferInsert
```

In `NewParcel` only `addressee` is required. Everything the table or your code can fill in is optional, the `id` too, because SQLite numbers the rows itself.

## Adding a row and seeing what you got

```ts
const result = await db.insert(parcels).values({ addressee: 'Accounts' })
// { changes: 1, lastInsertRowid: 12 }
```

By default you get SQLite's report: how many rows changed, and the last number it gave out. For the row itself, ask the same statement to hand it over:

```ts
const rows = await db.insert(parcels).values({ addressee: 'Accounts' }).returning()
// [{ id: 12, addressee: 'Accounts', fragile: false, remark: null, arrivedAt: '...' }]
```

`returning()` always gives a list, also for one row. Do not build the answer from what you were given: only the database knows what it kept.

One trap: a query does nothing until something awaits it. A line with `db.insert(...)` and no `await` or `return` in front of it adds no row and shows no error.

## A whole list at once

`values` also takes a list. That is still one INSERT, with one group of values per row:

```sql
insert into parcels (addressee) values ('Accounts'), ('Legal'), ('Kitchen')
```

A loop with an insert in it would make one trip per parcel, and when the third one fails, two are already in. One statement goes in whole or not at all.

Drizzle refuses an empty list, because an INSERT without values is not SQL. Decide what an empty list means before you ask.

TypeScript says that `changes` is a `number | bigint`, since SQLite can count further than a JavaScript number can. `Number(result.changes)` makes it a plain number.

## Your work in this issue

1. In `src/schema.ts`, add the three columns. Run `npm run demo` and look at the first table it prints.
2. Take the type `NewTool` from the table, and write `addTool` in `src/tools.ts`.
3. Write `addTools` for the rest of the box.

The demo stops at the first function that is not written yet, so you can run it after every task.
