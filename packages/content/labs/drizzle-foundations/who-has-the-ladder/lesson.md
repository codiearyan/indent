# Who has the ladder

## What you will be able to do

The library knows its tools. It does not know who has them. A loan ties two things together, a tool and a member, and in this issue you build that tie and ask questions across it. By the end you will be able to:

- let one table point at another, with the database guarding the link
- bring columns of several tables together in one query
- count per row of a table, zeros included

## The request from Odile

It is Friday, and somebody is at the desk for the step ladder. It is not on its shelf.

> **Odile:** I know it is lent. I do not know to whom. I have the loan book, but it says "ladder, Tom", and two weeks later nobody remembers which Tom. I want to ask the computer who has what, and what is due first.

Marek added the members last week, so `members` is there with its migration. The loans are yours.

## A column that points at another table

Take a dentist, who keeps `patients` in one table and their `visits` in another. A visit does not copy the name of the patient. It keeps the patient's id:

```ts
export const visits = sqliteTable('visits', {
  id: integer().primaryKey(),
  patientId: integer()
    .notNull()
    .references(() => patients.id),
  day: text().notNull(),
  paidOn: text()
})
```

`references` makes `patientId` a **foreign key**. From then on the database refuses a visit for a patient who is not there:

```txt
FOREIGN KEY constraint failed
```

It also refuses to delete a patient who still has visits. Without the rule, `patientId` is a number like any other, and one day a visit belongs to nobody.

The arrow function is there for the order of things. It lets one table mention another before that one is ready.

`paidOn` has no `notNull`. An empty value is an answer here: not paid yet.

A new table is a change like any other, so it needs a migration. Say `npx drizzle-kit generate --name visits` after you change the schema.

## Two tables in one query

The dentist wants a list of who still has to pay. The visits know who has not, the patients know the names:

```ts
const open = await db
  .select({ name: patients.name, day: visits.day })
  .from(visits)
  .innerJoin(patients, eq(visits.patientId, patients.id))
  .where(isNull(visits.paidOn))
  .orderBy(asc(visits.day))
// [{ name: 'M. Oduya', day: '2026-03-02' }, ...]
```

Read it as SQL, because that is what it becomes. `innerJoin` puts the matching patient beside each visit. The object in `select` says which columns you want and what they are called in your result. When you need a third table, add another join.

Two habits help. Ask for the columns by name, or you get every column of every table, grouped by table. And use `isNull` for an empty value: in SQL nothing is equal to null, not even null, so `eq` finds no rows.

These functions all come from `drizzle-orm`: `eq`, `isNull`, `asc`, `desc`, `count`.

## When there is nothing to match

An inner join only keeps pairs. A patient without a visit has no pair, so an inner join drops them. Often that is what you want. But who has never been in for a check-up? You only see them with a **left join**, which keeps every row of the first table:

| name     | visits.id |
| -------- | --------- |
| M. Oduya | 1         |
| M. Oduya | 2         |
| P. Lindh | null      |

P. Lindh is still there, once, with null in every column of `visits`.

Now count per patient. `groupBy` says what makes one line, and `count` counts within it:

```ts
db.select({ name: patients.name, visits: count(visits.id) })
  .from(patients)
  .leftJoin(visits, eq(visits.patientId, patients.id))
  .groupBy(patients.id)
```

What you put between the brackets of `count` matters. `count()` counts rows, and P. Lindh has one row. `count(visits.id)` counts the rows where that column holds something, and P. Lindh has none.

To sort by the number, give `orderBy` the same `count(...)` again, with `asc` or `desc` around it if you like.

Group by the id rather than the name. Two patients can both be called M. Oduya, and a name would melt them into one.

## Your work in this issue

1. In `src/schema.ts`, describe `loans`. Make the migration `loans`.
2. In `src/loans.ts`, write `toolsOut`.
3. Below it, write `loanCounts`.

If the migration came out wrong, `npm run undo` throws it away. Run `npm run demo` after each task. It builds the library from your migrations, copies the loan book into it and prints both lists.
