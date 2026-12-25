# The model has to change

## What you will be able to do

Somebody asks for one more thing, and the database already holds rows that nobody wants to lose. By the end of this issue you will be able to:

- write a change to the database down as a migration, and apply it
- add a field that the rows already there get a value for
- add a required field whose value is different from row to row

## The request from Tomasz

Tomasz gets the pitches ready, and he has carried the wrong pegs across the field once too often.

> **Tomasz:** I want to see what is under each pitch: grass, gravel or wood. Tents stand on grass, vans on gravel, cabins on wood, you can take that from me. And note when a pitch is open. For now that is all year, but we may close a few in the winter.

Until now `npm run setup` threw the database away and made a new one. Now the diary moves in for good, so from today the database has to change with its rows inside.

## A migration is a change, written down

`db update` makes a database match your contract and leaves no trace. A **migration** is the same change kept as files: the steps from one version of the contract to the next. Every database, yours, a colleague's, the real one, runs the same steps in the same order, each of them once.

Two commands do the work:

```sh
npx prisma migration plan --name first
npx prisma db migrate
```

`migration plan` compares your contract with the version that was applied last. It writes a folder in `migrations/app`, named after the time and the name you give, and prints the SQL. It touches no database, so this is the moment to read. `db migrate` runs the migrations your database has not had yet.

For the next change you go round again: edit the contract, `npx prisma contract emit`, plan, read, apply. When the plan says `No changes detected`, you forgot to emit. Apply one migration before you plan the next, and leave `db update` alone from now on: it changes the database and writes nothing down.

## Rows that are already there

Say the boat hire wants to know how many life jackets are in each boat:

```prisma
jackets Int @default(4)
```

The boats in the table get 4, and so does a new boat when nobody says a number. That is enough when one value is right for every row.

## When each row needs its own value

Next they want a `place` for each boat, an enum with `jetty` and `beach`. Rowing boats lie at the jetty and pedal boats on the beach, no default is right for all, and a new boat has to say where it goes. So the field has no `@default`.

Planned like the others, that migration only works on an empty table, and `db migrate` refuses it. So you tell Prisma that you fill in the old rows yourself, a **backfill**:

```sh
npx prisma migration plan --name place --backfill Boat.place
```

Open `migration.ts` in the new folder. It adds the field empty, then has two gaps, and only then makes the field required:

```ts
check: () => placeholder('Boat.place:check'),
run: () => placeholder('Boat.place:run')
```

Your queries go there. They need these lines under the imports:

```ts
import postgres from '@prisma/orm-postgres/runtime'
import { contractFromJson } from '@prisma/orm-postgres/static'

const { sql: db } = postgres({ contract: contractFromJson<End>(endContract) })
```

And this fills the two gaps for the boats:

```ts
check: () => db.public.Boat.select('id').where((f, fns) => fns.eq(f.place, null)).limit(1),
run: [
  () => db.public.Boat.update({ place: 'jetty' }).where((f, fns) => fns.eq(f.kind, 'rowing')),
  () => db.public.Boat.update({ place: 'beach' }).where((f, fns) => fns.eq(f.kind, 'pedal'))
]
```

`check` looks for a row that still has nothing. Prisma asks it before and after your updates. `run` was one gap and becomes a list, with an update for each kind. This `db` is closer to SQL than `db.orm`: `f` has the fields, and `fns` has the comparisons, so `fns.eq(f.kind, 'pedal')` is `kind = 'pedal'`.

Prisma does not run `migration.ts` itself. It runs `ops.json` beside it, and you write that one again by running your file, with the name of your own folder in it:

```sh
node migrations/app/20260814T0915_place/migration.ts
npx prisma db migrate
```

## When a migration came out wrong

A migration that others already ran stays as it is, and you put a new one on top. One that is only on your computer you can still put right. Two scripts help, and both start your database over with the diary in it:

- `npm run setup` runs the migrations you have. Use it after you corrected an update in `migration.ts` and ran that file again, or when `db update` slipped out by habit.
- `npm run undo` first throws your newest migration away, with all you wrote in it. Use it when the contract or the plan was wrong, then emit and plan again.

## Your work in this issue

1. Plan the first migration from the contract as it is, and apply it. `npm run demo` puts the diary in and prints the pitches.
2. Add `season` to `Pitch`, with a migration. Run `npm run demo` again: the same seven pitches, with one column more.
3. Add `ground`, with a migration that knows what each kind of pitch stands on.
