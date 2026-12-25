# A first model

## What you will be able to do

You know some SQL and some TypeScript. In this repo you use both at once: Skylark Campsite leaves its paper diary behind, and you build what replaces it with Prisma on a PostgreSQL database. By the end of this issue you will be able to:

- describe what you store as a model
- have Prisma make the table and the typed code for it
- read rows from TypeScript, in the order and with the fields you need

## The request from Rosalind

Rosalind takes the bookings at Skylark. The diary on her desk is three summers old.

> **Rosalind:** The first page is the pitches. Oak, Hazel, Stream and so on, what kind each one is, and what a night costs. Start with that page. I need it on the board at the gate too, cheapest first, because that is the first thing people ask.

She adds one thing on the way out: two years ago there were two pitches called Orchard for a week, and it was a bad week.

## What Prisma does

Your code has objects and the database has rows. An **ORM** sits between the two: you call methods, it writes the SQL, and the rows come back as objects.

Prisma starts from one file that describes your data, `src/prisma/contract.prisma`. Prisma calls it the **contract**. Everything else comes from it: the tables in the database, and the types your editor and compiler use.

## A model

Each kind of thing you store is a **model**. This one is for a different place, a boat hire on a lake:

```prisma
enum BoatKind {
  rowing
  pedal
}

model Boat {
  id    Int      @id @default(autoincrement())
  name  String   @unique
  kind  BoatKind
  seats Int
  notes String?
}
```

A line in a model is a **field**: its name, its type, and then what must be true about it. `@id` marks the field that identifies a row, and `autoincrement()` has the database count for you. `@unique` makes the database refuse a second boat with the same name. A `?` after a type means the value may be missing, so without one it is required.

An `enum` lists the only values a field may have. `kind BoatKind` accepts `rowing` and `pedal`, and the database turns anything else away.

The lines at the top of the file, `// use prisma-8` and `capabilities`, tell Prisma its own version and which database it may count on. Leave them as they are.

## From the model to code and tables

A change to the contract does nothing until Prisma has read it. Two commands do that:

```sh
npx prisma contract emit
npx prisma db update
```

The first writes `contract.json` and `contract.d.ts` next to the contract. Your code reads those two, so you never edit them, and you run the command after every change. The second makes the tables match.

Here `npm run setup` does both, starting from an empty database. Run it when the contract changed. `npm run demo` is quicker: it puts the diary's page back and prints what your functions read.

The database is a real PostgreSQL. It usually runs as a server of its own; in this repo it runs inside Node and keeps its files in your workspace, so there is nothing to install or start.

## Asking for rows

`src/prisma/db.ts` exports `db`, and your models are under `db.orm.public`. `public` is the name PostgreSQL gives to the place where tables go. This reads every boat:

```ts
const boats = await db.orm.public.Boat.all()
// [{ id: 1, name: 'Heron', kind: 'rowing', seats: 4, notes: null }, ...]
```

`.all()` sends the query. Whatever you put before it changes the question:

```ts
const quiet = await db.orm.public.Boat
  .select('name', 'seats')
  .orderBy((boat) => boat.seats.desc())
  .all()
// [{ name: 'Swan', seats: 6 }, { name: 'Heron', seats: 4 }]
```

`select` names the fields to send. `orderBy` takes a function: it gets the model, and you answer with a field and a direction, `asc()` for low to high or `desc()` for high to low. Both become part of the SQL, so the database does the work and only what you asked for travels.

## Your work in this issue

1. In `src/prisma/contract.prisma`, finish the model `Pitch`. Run `npx prisma contract emit`, then `npm run setup`.
2. In `src/pitches.ts`, write `allPitches`. Run `npm run demo`.
3. In the same file, write `priceList`, and look at the board it prints.

`npm run types` checks the types of the whole workspace. It complains until all three tasks are done, so read the lines about the file you are in.
