# Guests and their stays

## What you will be able to do

The database knows the guests and it knows the pitches, and nothing says who slept where. In this issue you join them up. Afterwards you will be able to:

- describe that a row of one model belongs to a row of another
- read a row together with everything that belongs to it, in one question
- write two rows that belong together so that both go in, or neither

## The request from Rosalind

> **Rosalind:** Mina Okoro is on the phone. She wants the same pitch as last summer. I have her number, I have a list of pitches, and which one she had is in the middle of the diary, on three different pages. When somebody rings I want one card: the guest, and every stay they had with us, the latest one on top.

And when somebody new rings, she writes a name on the inside cover and a booking in the middle. Last week she was called away in between. There is a guest in the diary now who never booked anything, and a family who is sure that they did.

## A row that points at another row

At the boat hire, a trip is one boat going out once. The trip has to remember which boat, and it does that with the boat's id:

```prisma
model Boat {
  id    Int    @id @default(autoincrement())
  name  String @unique
  trips Trip[]
}

model Trip {
  id     Int    @id @default(autoincrement())
  leaves String
  hours  Int
  boatId Int
  boat   Boat   @relation(fields: [boatId], references: [id])
}
```

`boatId` is a real column, a number. The line below it says what the number means: it is the `id` of a `Boat`. That makes it a **foreign key**, and the database now refuses a trip for a boat that does not exist. It also refuses to delete a boat that still has trips.

`boat` and `trips` are not columns. They are the two ends of the same **relation**, and they give your code a name to follow it by: from a trip to its boat, from a boat to its trips. `Trip[]` means there can be many. You write both ends.

`leaves` is a text such as `'2026-08-14'`. Written that way, dates sort in the right order as text. A larger project may well pick a date type.

A new model reaches the database the way every change does since the last issue: emit the contract, plan a migration, apply it.

## Reading a row with what belongs to it

You could read a boat, then its trips, and then ask something more for every trip. That is one question to the database per trip. `include` brings the relation along in the same one:

```ts
const boat = await db.orm.public.Boat
  .where({ name: 'Heron' })
  .include('trips')
  .first()
// { id: 1, name: 'Heron', trips: [{ id: 7, leaves: '2026-08-14', hours: 2, boatId: 1 }] }
```

The name is the one of the field in the model. A boat that never went out has `trips: []`.

A function as the second argument shapes what comes along. It gets the related model, and takes the same methods as any query:

```ts
.include('trips', (trip) =>
  trip
    .where((trip) => trip.hours.gt(1))
    .orderBy((trip) => trip.hours.asc())
    .select('leaves', 'hours')
)
```

`include` works in there as well. If a trip also belonged to a skipper, `trip.include('skipper', (skipper) => skipper.select('name'))` would put `skipper: { name: 'Ada' }` on every trip. It is still one statement.

## Writing two rows that belong together

A new boat and its first trip are two rows in two tables. Two `create` calls after each other can stop in between: the boat is in, the trip is not. Instead, describe both in one:

```ts
const boat = await db.orm.public.Boat
  .include('trips')
  .create({
    name: 'Swan',
    trips: (trip) => trip.create([{ leaves: '2026-08-15', hours: 3 }])
  })
```

The relation takes a function here too. There is no `boatId` in the trip, because the boat has no id before it is written. Prisma puts it in. It sends both writes as one unit, so when the second is refused, the first is taken back and your call throws the error of the database.

A `create` gives back the row it made, without its relations. `include` in front of it brings them along.

## Your work in this issue

1. In `src/prisma/contract.prisma`, add the model `Stay`, with its two relations. Emit the contract, plan a migration called `stays`, and apply it. If it came out wrong, `npm run undo` takes the newest migration away.
2. In `src/guests.ts`, write `guestCard`. Run `npm run setup` once, then `npm run demo`.
3. In `src/stays.ts`, write `welcome`, and see in the demo what happens to a guest who asks for a pitch that is not there.
