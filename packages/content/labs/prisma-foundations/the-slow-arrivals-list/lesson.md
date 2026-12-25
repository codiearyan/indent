# The slow arrivals list

## What you will be able to do

The diary is a database now, with the old summers copied in. It gives the right answers. In this issue you look at what those answers cost. By the end you will be able to:

- see how many statements your code sends, and spot the loop that sends too many
- read a long list page by page, without losing or repeating a line
- add an index, and see the database use it

## The request from Tomasz

Tomasz stands in the field with a tablet, one bar of signal, and a car at the gate.

> **Tomasz:** The arrivals list is right, but on a full Saturday I count to four before it shows. It was quick in May. I also want to flick through all the arrivals, a page at a time, without waiting for every summer we ever had.

The database is in the office. Every statement goes there over the field's weak signal, and the answer comes back. One trip is short. The list makes nine of them for four arrivals.

## One question, and one more per line

At the boat hire on the lake, somebody printed the trips of a day like this:

```ts
const trips = await db.orm.public.Trip.where({ day }).all()
for (const trip of trips) {
  const boat = await db.orm.public.Boat.where({ id: trip.boatId }).first()
  console.log(boat?.name, trip.leaves)
}
```

It reads well, and it works. But the first line sends one statement, and the loop sends one more for each trip: 30 trips, 31 statements. This is called the **N+1 problem**. Tests with two rows do not show it, and it grows with the business.

The cure is to say up front what you need:

```ts
const trips = await db.orm.public.Trip.where({ day })
  .include('boat')
  .orderBy((trip) => trip.boat.name.asc())
  .all()
```

One statement, whether there are 3 trips or 300. A trip has exactly one boat, so `trip.boat` is an object, not a list, and you can sort by one of its fields. The rows arrive with everything the loop needs, and an ordinary `map` puts them in the shape you want.

A detail about types: `include('boat', (boat) => boat.select('name'))` fetches less, but a function there could also filter the boat away, so TypeScript then says `trip.boat` may be `null`. A plain `include` of a required relation never is.

`npm run demo` prints how many statements your list took. The counter is `src/statements.ts`, which Prisma calls before every statement it sends.

## Pages that hold still

`.limit(20)` stops after 20 rows. For the next 20 you could add `.offset(20)`, which skips rows by counting them. But the count is from the top, and the top moves. When somebody books an early trip between two pages, every line shifts down by one and the last line of page one is back on page two. When an early trip is cancelled, a line goes missing and nobody notices.

A **cursor** remembers a place, not a number: "after this row". This reads old trips, the newest first:

```ts
const newestFirst = db.orm.public.Trip.orderBy([
  (trip) => trip.day.desc(),
  (trip) => trip.id.desc()
])
const page = await newestFirst.limit(20).all()
const last = page[page.length - 1]
const next = await newestFirst.cursor({ day: last.day, id: last.id }).limit(20).all()
```

Two things to notice. The order has a second field, because many trips share a day, and with only the day a cursor could not say where in that day you were. The cursor has a value for each field of the order. And `newestFirst` is not sent by itself: a query is a value you can keep and add to until `.all()` sends it.

## A shortcut into the table

Ask for one day, and the database reads every row to see which ones match. That is quick with fifty rows, and slower every summer. An **index** is a sorted copy of one or more fields that points at the rows, like the index of a book. In a model it is a line of its own, after the fields:

```prisma
model Trip {
  id     Int    @id @default(autoincrement())
  day    String
  boatId Int

  @@index([day])
}
```

With several fields, as in `@@index([boatId, day])`, it is sorted by the first one, and only within that by the second. It answers "the trips of this boat", but it is little help with "the trips of this day". So start from the question. An index also costs something, since every new row has to be put into it. Add the ones a question needs, not one per field.

It is a change to the contract, so it travels like the others: emit, plan a migration, migrate.

`EXPLAIN` in front of a query makes PostgreSQL say how it would find the rows. The demo prints it. `Seq Scan` means it reads the table from start to end, and a line with `Index Scan` means it uses an index.

## Your work in this issue

Start with `npm run setup`, then `npm run demo`.

1. In `src/arrivals.ts`, rewrite `arrivalsOn` so that it asks once.
2. In the same file, write `arrivalsAfter`. The demo prints the first two pages.
3. In `src/prisma/contract.prisma`, add the index to `Stay`. Run `npx prisma contract emit`, then `npx prisma migration plan --name arrivals-index`, then `npx prisma db migrate`. If the migration came out wrong, `npm run undo` takes your newest one away, and `npm run setup` makes the database again.
