# The table has to change

## What you will be able to do

So far your tables came from `push`, and the demo threw the database away each time. That stops working on the day the rows are real. In this issue you change a table that is in use. By the end you will be able to:

- write a change to the database down as a migration, and run it
- add a required column to a table that already has rows
- move data with SQL of your own, in the same row of steps

## The request from Marek

Marek has spent Sunday with a paint pot. Every shelf at Larkrise has a letter now.

> **Marek:** I want to see on the computer which shelf a tool stands on. Garden things go on G, power tools on P. Odile has all her cards in there since Saturday, so please do not make her type them again.

The code is one new column. The cards are the hard part. `push` compares your schema with the database and changes the database on the spot. When a change does not fit the rows that are there, it asks whether it may go on, and going on means that every row is wiped. It also leaves no trace, so nobody can make the same change on another computer.

## A change you can keep

A **migration** is a small file with the SQL for one change. Migrations are kept with your code and run in order, once each. An empty database that runs them all ends up the same as one that has been there from the start.

Say an allotment keeps its `plots` in a database. This writes down the table as it is today:

```sh
npx drizzle-kit generate --name plots
```

drizzle-kit makes a folder in `drizzle/`, named after the moment you made it, with two files:

- `migration.sql` is the SQL that will run
- `snapshot.json` is what your schema looked like, so the next `generate` can see what changed

Nothing has touched the database yet. That is a second command:

```sh
npx drizzle-kit migrate
```

It runs every migration the database has not had yet, and writes their names in a table of its own, `__drizzle_migrations`. Run it again and nothing happens.

## A new column for old rows

The allotment gets a second gate, and every plot has to say which one is nearest. The new column goes in the schema:

```ts
gate: text().notNull().default('north')
```

Then `generate --name gate` compares, and writes only the difference:

```sql
ALTER TABLE `plots` ADD `gate` text DEFAULT 'north' NOT NULL;
```

Why the default? There are plots in the table already, and the database must write something down for each. Without a default it refuses:

```txt
Cannot add a NOT NULL column with default value NULL
```

`$defaultFn` does not help here. It runs in your code when your code adds a row, and these rows are older than that. A value for rows that are already there has to come from the database, so it belongs in `default`.

When a migration fails, everything it did is undone.

## What has run stays as it is

It is tempting to open the first migration and add the column there. On an empty database that works. But the allotment's database already ran the first one, and it is ticked off by name: your edit would never reach it.

So the rule is simple. A migration that has run on a database people use is history, and a change is always a new one. A migration that never got that far, because it failed or you spotted a mistake, is only a draft. `npm run undo` throws the newest one away, so you can generate it again.

## SQL of your own

Sometimes the table is right and the rows are not. drizzle-kit cannot guess that, so you ask for an empty migration and write it yourself:

```sh
npx drizzle-kit generate --custom --name nearest_gate
```

```sql
-- Custom SQL migration file, put your code below! --
UPDATE plots SET gate = 'south' WHERE number > 20;
--> statement-breakpoint
UPDATE plots SET gate = 'east' WHERE soil = 'sand';
```

Start on a new line, because the rest of a line after `--` is a comment. And mind the odd line in the middle: drizzle-kit sends the file to the database in pieces, and it cuts at `--> statement-breakpoint`. Leave it out and SQLite runs the first statement and quietly skips the second. It goes between statements, never after the last one.

Think about `WHERE` twice here. While you write, people go on working. If somebody already set the gate of plot 24 by hand, should your migration overrule them?

## Your work in this issue

1. Make the first migration, `start`, from the schema as it is.
2. Add `shelf` to `src/schema.ts` and make the migration `shelf`.
3. Make an empty migration, `fill_shelves`, and write the move to the shelves.

`npm run demo` is a rehearsal. It starts with an empty file, runs your migrations one at a time, puts in Odile's cards after the first, and lets Marek put one tool away by hand after the second. It leaves `library.db` full of tools, so you can also run the next migration on it yourself.
