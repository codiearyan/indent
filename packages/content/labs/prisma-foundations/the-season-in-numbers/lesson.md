# The season in numbers

## What you will be able to do

Every stay of the season is in the database, and now the questions are about all of them at once. Afterwards you will be able to:

- have the database count and add up, so that one number travels and not a thousand rows
- get a number for each row of another table, also for the rows that have none
- group rows, and keep only the groups that matter

## The request from Rosalind

It is the last evening of September. Rosalind has the diary, a calculator and a pot of tea.

> **Rosalind:** How many stays did we have, and how many nights is that together? Which pitch earned its keep, and which one did nobody want? And who came three times or more? They get a card at Christmas. I have added it up twice and I have two answers.

You could read every stay and add up in a loop. It works, and it has the whole diary travel from the database to your code for the sake of two numbers. After ten summers that is a lot of diary.

## One answer about all the rows

`aggregate` asks for numbers instead of rows. At the boat hire:

```ts
const day = await db.orm.public.Trip
  .where({ leaves: '2026-08-14' })
  .aggregate((trips) => ({ longest: trips.max('hours'), hours: trips.sum('hours') }))
// { longest: 4, hours: 19 }
```

The function gets the rows as a whole, and you give back an object with the names you want in the answer. There is `count()` for how many, and `sum`, `avg`, `min` and `max` for a field. `aggregate` sends the query, so nothing comes after it.

Ask the same about a day on which no boat went out, and you get `{ longest: null, hours: null }`. The sum of nothing is not 0 in SQL, it is null. Only `count()` gives 0. When a person reads the number, decide what they should see: `hours ?? 0` is 0 when the left side is null.

## A number for each row

`include` brought the trips of a boat along. When you only want a number about them, the function in it can end in one:

```ts
const boats = await db.orm.public.Boat
  .select('name')
  .include('trips', (trip) => trip.count())
  .all()
// [{ name: 'Heron', trips: 12 }, { name: 'Swan', trips: 0 }]
```

`trips` is now a number and not a list. `trip.sum('hours')` works the same way, with null for a boat that stayed at the jetty. Every boat is there, because the question starts from the boats.

The result has the names of the fields and relations. When the list should say something else, `map` turns one shape into the other in your code. The same goes for the order: `orderBy` here cannot sort by a sum, and a short list like this one is quickly sorted after it arrived:

```ts
rows.sort((a, b) => b.trips - a.trips || a.name.localeCompare(b.name))
```

The first part puts the larger number first. When both are equal it gives 0, and `||` moves on to the names.

## Groups, and which ones to keep

The other way round starts from the trips. `groupBy` puts the trips of one boat on one pile, and you get a row per pile:

```ts
const busy = await db.orm.public.Trip
  .where({ leaves: '2026-08-14' })
  .groupBy('boatId')
  .having((trips) => trips.sum('hours').gt(5))
  .aggregate((trips) => ({ hours: trips.sum('hours') }))
// [{ boatId: 1, hours: 8 }, { boatId: 6, hours: 7 }]
```

`where` and `having` both leave something out, at different moments. `where` looks at single trips, before there are piles. `having` looks at a finished pile, so it can ask about a sum or a count. A boat without a trip has no pile and is not in the answer.

A group only knows what it was grouped by, here the id of the boat. The names take a second question, one for all of them:

```ts
const ids = busy.map((group) => group.boatId)
const boats = await db.orm.public.Boat.where((boat) => boat.id.in(ids)).all()
```

The boats come back in an order of their own, so match them by id and not by their place in the list. That is two questions however many boats there are. One question per boat would be a third, a fourth and a fifth.

Group by the id and not by the name: two people may well be called the same.

## Your work in this issue

Everything is in `src/season.ts`. Run `npm run setup` once, then `npm run demo` after each task.

1. Write `totals`, the two numbers for the whole season.
2. Write `nightsPerPitch`, with every pitch on it.
3. Write `regulars`, the list for the Christmas cards.
