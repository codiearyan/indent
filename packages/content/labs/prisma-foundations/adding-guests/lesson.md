# Adding guests

## What you will be able to do

The pitches are in the database, and somebody has to sleep on them. In this issue you store guests, and you write rows for the first time instead of only reading them. By the end you will be able to:

- say which facts may be missing, and which ones the database fills in
- add one row and use what comes back
- add a whole list at once, and let the database skip what it already has

## The request from Rosalind

> **Rosalind:** The guests are on the inside cover of the diary. Name, email, and a phone number when they gave me one. Mina Okoro is on there twice, because she came two summers running and I forgot I had her. When someone rings I want to add them, and I want the whole cover copied without anybody going in twice.

An email is the only thing on the cover that belongs to one person. Names do not: Rosalind has had two Peters in one week.

## Missing, unique, filled in

The example for this issue is a choir with singers:

```prisma
model Singer {
  id       Int      @id @default(autoincrement())
  name     String
  badge    Int      @unique
  voice    String?
  joinedAt DateTime @default(now())
}
```

Every field answers three questions.

**May it be missing?** `voice String?` says yes. A singer without a voice yet has `null` there, which in SQL means "no value". Without the `?`, the database refuses a row that leaves the field out.

**May two rows share it?** `@unique` says no, and the database keeps that promise whatever program writes to it.

**Who fills it in?** `@default(...)` gives a value for a row that does not bring its own. `now()` is the moment the row goes in, by the clock of the database. `DateTime` is the type for a moment, and in your code it is a JavaScript `Date`.

## Adding one row

```ts
const singer = await db.orm.public.Singer.create({ name: 'Ines', badge: 14 })
// { id: 1, name: 'Ines', badge: 14, voice: null, joinedAt: 2026-05-03T18:20:11.402Z }
```

You pass the fields you know, straight into `create`. What comes back is the row as the database has it, and that is more than you sent: the `id`, the `null` for the voice, the moment. So return this row, not the object you started from. Nobody can book a pitch for a guest whose `id` you threw away.

Give a second singer badge 14 and the promise throws:

```text
SqlQueryError: duplicate key value violates unique constraint "Singer_badge_key"
```

Read it from the back: the table `Singer`, the field `badge`, and a value that is there already. Nothing was written. This error is good news, so do not hide it: whoever called `create` has to know that the singer did not go in.

## Adding a list

`createAll` takes a list and sends all of it in one `INSERT`. It gives the new rows back. `createAndCount` does the same and only says how many rows went in.

One statement matters for two reasons. A list of 300 costs one trip to the database instead of 300. And one statement is all or nothing: when one row is refused, none of them go in.

That second part is a problem when some singers are in the table already. You could read the badges first and take those singers out of the list, but somebody else may add one between your look and your insert. The database checks the unique rule at the moment it writes, so let it decide:

```ts
const added = await db.orm.public.Singer.createAll(singers, {
  onConflict: 'skip',
  conflictOn: ['badge']
})
```

`onConflict: 'skip'` means: a row that breaks a unique rule is left out, and the others still go in. `conflictOn` names the rule you mean. In SQL this is `ON CONFLICT ("badge") DO NOTHING`. The singer who was there first is not touched, and that holds inside the list as well: when two rows carry the same badge, the first one is in by the time the second one is tried.

`added` holds only the new rows. An empty list is fine too: Prisma has nothing to send and gives you an empty result.

One thing will look odd in the demo: the numbers in `id` have gaps. PostgreSQL takes the next number before it finds out that a row is skipped, and it never hands the same one out again. An `id` says which row it is, not how many there are.

## Your work in this issue

1. In `src/prisma/contract.prisma`, write the model `Guest`. Run `npx prisma contract emit`, then `npm run setup`.
2. In `src/guests.ts`, write `addGuest`. It is what runs when someone rings.
3. In the same file, write `importGuests`. Run `npm run demo`: it writes down Asha, copies the inside cover twice, and prints every guest.

`npm run types` complains about `Guest` until your model is there and the generated files know it.
