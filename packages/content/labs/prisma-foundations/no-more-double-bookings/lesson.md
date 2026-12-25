# No more double bookings

## What you will be able to do

One thing from the paper days is still with Skylark: two families, one pitch. In this issue you end it. By the end you will be able to:

- say why looking first is not enough when two people act at once
- write a rule about two fields together, and let the database keep it
- put several changes in one transaction, so that all of them happen or none
- turn the refusal of the database into an answer for a person

## The request from Rosalind

> **Rosalind:** Saturday, two families at Orchard, both with my confirmation. I took one on the phone while Tomasz took the other at the gate. We both looked, and it was free. How can it be free twice?

## Why looking first is not enough

This is what happened, minute by minute:

| Rosalind          | Tomasz            |
| ----------------- | ----------------- |
| looks: it is free |                   |
|                   | looks: it is free |
| books it          |                   |
|                   | books it          |

Both looked, both were right, and both booked. Code that asks "is it free?" and then writes has the same gap between the two steps, only shorter. Most days nobody falls into it. On the first Saturday in August somebody does.

Doing both steps in one transaction, as below, does not close the gap. A server runs many transactions side by side, and one cannot see what another has not finished yet. In this repo it would only seem to work: the PostgreSQL inside Node runs one transaction at a time.

Only one place meets every booking: the database. So the rule belongs there.

## A rule about two fields

`@unique` behind a field is a rule about that field alone. At the sailing club by the lake, a skipper may vote for the best boat of a race, once. A skipper votes in many races and a race has many votes, so neither field is unique by itself. The two together are:

```prisma
model Vote {
  id        Int     @id @default(autoincrement())
  boat      String
  raceId    Int
  race      Race    @relation(fields: [raceId], references: [id])
  skipperId Int
  skipper   Skipper @relation(fields: [skipperId], references: [id])

  @@unique([raceId, skipperId])
}
```

When two votes of one skipper arrive in the same moment, the second has to wait until the first is finished, and is then refused. That also holds between two transactions. No code has to look first.

For the campsite, a stay is a start and a number of nights, and "do these two overlap?" is not a rule you can write with `@@unique`. Think smaller: what is taken is a pitch for one night. With a row for every night, the rule is as simple as the one above. A guest leaves in the morning, so three nights from the 14th are the 14th, the 15th and the 16th, and somebody else can arrive on the 17th.

## All of it or none of it

A booking is now several rows, and one of them may be refused. What about those that already went in? The boat hire sells cards with hours, and a customer moves two hours to a friend's card:

```ts
const card = await db.transaction(async (tx) => {
  await tx.orm.public.Card.where({ id: friendId })
    .updateAndCount((card, { fns }) => ({ hours: fns.add(card.hours, 2) }))
  return tx.orm.public.Card.where({ id: ownId })
    .updateFirst((card, { fns }) => ({ hours: fns.subtract(card.hours, 2) }))
})
```

When the function returns, the transaction **commits**: both changes are kept, and `card` is what you returned. When anything inside it throws, it **rolls back**: the database is as it was before, and the error comes out of `db.transaction`.

Every query inside goes through `tx`. A query on `db` runs outside the transaction and is not undone. Here it even waits for the transaction around it to end, and after two seconds Prisma gives up with `Transaction callback exceeded its timeout`. If you see that, look for a `db` that should be a `tx`.

## A refusal is an answer

A refusal of the database arrives as an error with a `sqlState`, a code of five characters. `23505` means that a unique rule was broken, `23503` that a row points at something that is not there. The club turns the first into an answer:

```ts
try {
  return { vote: await db.orm.public.Vote.create(vote) }
} catch (error) {
  if ((error as { sqlState?: string }).sqlState === '23505') return { problem: 'voted' }
  throw error
}
```

The last line matters. A full disk is not a second vote. Whoever swallows every error tells a customer something that is not true, and hides the real trouble from the people who could fix it.

## Your work in this issue

1. In `src/prisma/contract.prisma`, add the model `StayNight`. Run `npx prisma contract emit`, then `npx prisma migration plan --name stay-nights`, then `npm run setup`. If the migration came out wrong, `npm run undo` takes your newest one away.
2. In `src/bookings.ts`, write `book`. `npm run demo` has Mina and Peter book Oak at the same moment.
3. In the same file, write `move`.

The stays already in the diary need their nights too, and `src/seed.ts` writes them down. On a database that is in use, that step belongs in the migration, like the ground under each pitch.
