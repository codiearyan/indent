# A first table

## What you will be able to do

You know some SQL and some TypeScript, and until now they lived in different files. In this repo they meet. Larkrise Tool Library wants its index cards in a database, and you reach that database from TypeScript with Drizzle, a library that turns code into SQL. By the end of this issue you will be able to:

- describe a table in TypeScript and have the database made from it
- read every row of a table
- take the type of a row from the table, so the two can never disagree

## The request from Hedda

Hedda runs the desk at Larkrise. Behind her is a drawer with one card per tool.

> **Hedda:** Every card says the same three things: what it is, what kind of tool it is, and the deposit. I want them on the computer, so I can print a label for each shelf. And please, no half cards. Last year somebody wrote down a tool with no deposit, and we lent it for nothing.

So a tool without a deposit must be impossible, not just unlikely. That is a job for the database, and you write it down once, in the table.

## What an ORM is

Your code has objects and the database has rows. An **ORM** is a library that sits between the two: you call methods, it writes the SQL, and it gives you the rows back as objects.

Drizzle stays close to SQL on purpose. When you know what query you want, you can usually guess the code. And because the code is TypeScript, a column you misspell is an error before anything runs.

## A table in code

This is a table for a different place, a set of allotment plots:

```ts
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'

export const plots = sqliteTable('plots', {
  number: integer().primaryKey(),
  holder: text(),
  soil: text({ enum: ['clay', 'sand', 'loam'] }).notNull(),
  squareMetres: integer().notNull()
})
```

The first argument is the table's name in the database. Each key of the object is a column. `text()` and `integer()` say what it holds, and whatever comes after the dot is a rule. `notNull()` means the database refuses a row without that value. `holder` has no such rule, because a plot can be free.

`enum` is a rule for TypeScript only. It lists the texts your code may use, so `soil: 'chalk'` does not compile. The database itself only sees text.

## From code to a real table

Describing a table does not make it. The tool that does is `drizzle-kit`. It reads your description, looks at the database, and runs the SQL that is missing:

```sh
npx drizzle-kit push
```

It finds both through `drizzle.config.ts`. At Larkrise the database is one file, `library.db`, and `src/db.ts` opens it with the SQLite that is built into Node. There is no server to start.

`npm run push` in this workspace is the same command. When the table already has rows and your change would cost them, it stops and asks first. Here you can say yes: the cards are safe in `src/cards.ts`.

The demo starts from an empty file every time, pushes your table, fills it with Hedda's cards and prints what your code reads.

## Rows with a type

A query starts at `db`. This reads the whole table of plots:

```ts
const all = await db.select().from(plots)
// [{ number: 4, holder: null, soil: 'clay', squareMetres: 120 }, ...]
```

You never wrote a type, but `all` has one: Drizzle worked it out from the table. `holder` is `string | null` there, because the column may be empty. When you want to use that type by name, for a function that takes one plot, ask the table for it:

```ts
export type Plot = typeof plots.$inferSelect
```

If you wrote the type by hand instead, it would be right today. The first time somebody adds a column, it would quietly be wrong.

## Your work in this issue

1. In `src/schema.ts`, give the `tools` table the rest of the card. Run `npm run push`.
2. In `src/tools.ts`, write `allTools`. Run `npm run demo`.
3. Take the type `Tool` from the table, and use it to write `shelfLabel`.

`npm run types` checks the types of the whole workspace. It complains until the first two tasks are done, so read the lines about the file you are in.
