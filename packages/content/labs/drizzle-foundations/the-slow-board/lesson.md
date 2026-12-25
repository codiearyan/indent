# The slow board

## What you will be able to do

Your code gives the right answers now. In this issue it learns to give them cheaply. A query library makes it easy to ask the database one small question after another, and nothing looks wrong until there are many rows. By the end you will be able to:

- spot code that sends one statement per row, and turn it into one question
- let the database add up figures, and get a real number back
- read the plan of a query, and add the index it is missing

## The request from Hedda

Larkrise has grown. There are 25 of every tool now, 40 members, and 2,000 loans in the file. Above the desk hangs a screen with every tool on it, driven by the oldest computer they own.

> **Hedda:** The board was instant when we had eight tools. Now I open it and I can say good morning to somebody before it is there. Nothing on it is wrong, mind you. And while you are at it, the list of who is late takes its time as well.

Run `npm run demo` first. On your computer it is quick, so do not wait to feel the problem. Read what is printed beside the board: how many statements were sent and how many rows came back.

## One question, not two hundred

Code like this reads well, and it is the reason the board is slow. The example is a garden society with plots and repair jobs:

```ts
for (const plot of await db.select().from(plots)) {
  const jobs = await db.select().from(repairs).where(eq(repairs.plotNumber, plot.number))
}
```

One statement for the plots, then one more for each plot. This is called the **N+1 problem**: N rows, N+1 statements. Each one is quick, but the number grows with the table. Here the database is a file beside your code. In most jobs it is on another computer, and every statement is a trip there and back.

The database can put the tables together itself. That is a join, in one statement:

```ts
await db
  .select({ plot: plots.number, job: repairs.what })
  .from(plots)
  .leftJoin(repairs, and(eq(repairs.plotNumber, plots.number), eq(repairs.urgent, true)))
```

Look at where `urgent` stands. In the brackets of the left join, it decides which jobs are put beside a plot, and a plot without one stays in the list with `null`. In a `where` after the join, it would decide which rows survive, and every plot without an urgent job would be gone. For a list that must keep everything, that place matters.

You can add another `leftJoin` after the first. If the first one found nothing, the second has nothing to match either, and gives `null` too.

## Let the database add up

The second kind of waste sends one statement and fetches far too much: every row there is, to work out a few figures in JavaScript. SQL has `count` and `sum` for that, together with `groupBy`:

```ts
const heaviest = await db
  .select({ plot: harvests.plotNumber, grams: sum(harvests.grams).mapWith(Number) })
  .from(harvests)
  .where(eq(harvests.year, 2025))
  .groupBy(harvests.plotNumber)
  .orderBy(desc(sum(harvests.grams)))
```

The rows that come back are the answer, one per plot. You can join tables before you group, and use columns of all of them. Group by what makes a thing itself: two people can have one name, but never one id. All these functions come from `drizzle-orm`, and so does `lt`, which means less than.

`mapWith(Number)` is there for a reason. Without it, `sum` gives you a text such as `'4200'`, because some databases have sums too large for a JavaScript number. The type `npm run types` sees is `number | null`: the sum of no rows at all is null.

## How the database looks for a row

Your query says what you want. The database decides how to find it, and `EXPLAIN QUERY PLAN` in front of a query makes it tell you. This is the plan for the harvests of one plot:

```text
SCAN harvests
```

`SCAN` means it reads the whole table and looks at every row. An **index** is a second, sorted list of one column, with a pointer to each row, like the one at the back of a book. You describe it with the table, as the third argument, and `index` comes from the same import as `integer`:

```ts
export const harvests = sqliteTable(
  'harvests',
  { id: integer().primaryKey(), plotNumber: integer().notNull(), grams: integer().notNull() },
  (table) => [index('harvests_by_plot').on(table.plotNumber)]
)
```

After its migration the same question has another plan:

```text
SEARCH harvests USING INDEX harvests_by_plot (plotNumber=?)
```

`SEARCH` goes straight to the right rows. The brackets say which column it used to get there. An index is not free: the database keeps it up to date on every insert. So you add one for a question your code really asks, not one per column.

## Your work in this issue

1. In `src/board.ts`, write `board` again so that the number of statements stays the same however many tools there are.
2. In the same file, have the database do the work of `overdueByMember`.
3. In `src/schema.ts`, add the index for the question in `src/loans.ts`: which loan of this tool is open? Then make its migration with `npx drizzle-kit generate --name loans_by_tool`. If it came out wrong, `npm run undo` throws it away.

Run `npm run demo` after each one. The rows it prints must not change. The figures beside them should.
