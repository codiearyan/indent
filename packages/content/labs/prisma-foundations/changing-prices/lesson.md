# Changing prices

## What you will be able to do

Until now the tables only grew. This time rows change and disappear, and a mistake costs more than a wrong answer on the screen. By the end of this issue you will be able to:

- change one row, or a whole group, and know what happened
- let the database work out a new value from the old one
- remove a row, and say why Prisma wants a filter first

## The request from Rosalind

> **Rosalind:** August starts on Saturday. Every van pays three pounds more, and Oak has a new picnic table, so Oak goes up on its own. Tomasz says Stream is under water. Take it off the list, and he tells me when it is dry. And Colm Brady wrote: he is moving abroad and asks us to forget him. Last year I did all that with an eraser, and I rubbed out Hazel by accident.

## One change, three endings

The example for this issue is a plant nursery with a model `Plant`: a unique `name`, the `bed` it stands in and a number of `pots`.

```ts
const plant = await db.orm.public.Plant.where({ id: 12 }).updateFirst({ pots: 40 })
// { id: 12, name: 'Sage', bed: 'herbs', pots: 40 }
```

`where` says which row, and the object has only the fields that change. The others stay as they are. In SQL this is one `UPDATE`.

A change can end in three ways, and so can a delete:

| Ending                             | Rows                | What comes back      |
| ---------------------------------- | ------------------- | -------------------- |
| `updateFirst`, `deleteFirst`       | one                 | the row, or `null`   |
| `updateAll`, `deleteAll`           | every row that fits | a list of those rows |
| `updateAndCount`, `deleteAndCount` | every row that fits | how many there were  |

So there is no need to look first whether a row exists. "Nothing fitted" is not an error, it is `null`, an empty list or `0`, and you decide what that means to whoever called. After a delete, the row you get back is the last trace of it: use it if you still need something from it.

## Let the database do the sum

Every plant in the bed with herbs loses one pot to the frost. The numbers are all different, so there is no single value to write. The slow way is to read the plants, subtract in JavaScript, and write them back one at a time. With 60 plants that is 61 statements.

It is also wrong now and then. Say Sage has 40 pots when you read it. Before you write 39, somebody sells ten and the database says 30. Then your 39 goes in, and ten sold pots are back on the shelf. The number you computed was right for a moment that has passed.

So do not send a number. Send the sum:

```ts
const changed = await db.orm.public.Plant.where({ bed: 'herbs' }).updateAndCount(
  (plant, { fns }) => ({ pots: fns.subtract(plant.pots, 1) })
)
// 60
```

The function does not run once per plant. Prisma calls it once, to find out what you mean, and turns it into `SET "pots" = "pots" - 1`. `plant.pots` stands for the field, not for a number, which is why `plant.pots - 1` does not work here. `fns` has `add`, `subtract`, `multiply` and `divide`.

One statement also means all or nothing. No moment exists in which half of the bed is changed.

## Why Prisma wants a filter

In SQL, `DELETE FROM "Plant"` is a complete sentence, and it empties the table. Nobody writes that on purpose very often. People write it when they forget the `WHERE`.

Prisma refuses it. Without a filter, an update or a delete is an error for TypeScript, and if you run it anyway it stops before anything is sent:

```text
Cannot deleteAll Plant: its filter has no condition
code ORM.WHERE_MISSING
```

The same goes for a filter whose value is `undefined`, say an `id` that got lost on the way. In a filter that is ignored, a lost `id` means "every row". Here it means an error.

When you do want every row, you say so with `where(all())`, and whoever reads the code sees that it was meant.

A filter can still be wrong. Before you delete by anything but an `id` or another unique field, run the same `where` with `.all()` and read what it finds.

## Your work in this issue

Run `npm run setup` once, then `npm run demo` after each task. The demo puts the diary back first, so nothing you delete stays gone.

1. In `src/pitches.ts`, write `setPrice`, for Oak.
2. In the same file, write `raisePrices`, for the vans.
3. Write `closePitch` there, for Stream, and `forgetGuest` in `src/guests.ts`, for Colm.
