# The last drill

## What you will be able to do

Larkrise has a second computer at the desk since last week, and two people can ask for the same thing in the same second. In this issue the database gets the last word. By the end you will be able to:

- put a rule in the database that holds for everybody who writes to it
- turn a refusal of the database into an answer your code can give
- make several writes one change, which happens as a whole or not at all

## The request from Odile

It was a sunny Saturday, and both computers were busy.

> **Odile:** I lent the last drill to Ines, and at the other end of the desk somebody lent it to Tom. The screen said it was in, for both of us. And Wren wanted three tools for one job, got two, and the third was gone. What is Wren to do with two? Either the whole list or nothing, please.

## Why looking first is not enough

The natural code looks first and writes after: is the drill in? Then lend it. With two computers, this can happen:

| Odile's computer       | the other computer     |
| ---------------------- | ---------------------- |
| looks: the drill is in |                        |
|                        | looks: the drill is in |
| writes: Ines has it    |                        |
|                        | writes: Tom has it     |

Both looks were right, and the last write is wrong. See it happen with `npm run saturday`. It runs the code that was at the desk, for two people at once.

Better code does not close the gap. You can look twice, or make the lines faster, and there is still a moment between the last look and the write. Neither computer can see what the other is about to do. Only the database sees every write, one after the other, so the rule belongs there. After Task 2, run `npm run saturday` again: the same code, and another ending.

## A rule for every writer

"No two rows alike" is a rule on an index. This garden society keeps one phone number per gardener, and one main plot each:

```ts
export const gardeners = sqliteTable(
  'gardeners',
  { id: integer().primaryKey(), phone: text().notNull() },
  (table) => [uniqueIndex('gardeners_phone').on(table.phone)]
)
```

A `where` limits the rule to some of the rows. A gardener may have many plots, but only one with `isMain`:

```ts
uniqueIndex('one_main_plot').on(table.gardenerId).where(sql`${table.isMain} = 1`)
```

Rows outside the condition never clash. `isNull(...)` works as a condition there too.

There is also `.unique()` on the column itself, but SQLite cannot add that to a table in use. drizzle-kit then builds the table again and drops the old one, and the database refuses when other tables point at it. A unique index is added beside the table. So read the SQL before you run it. If it is not what you meant and has run nowhere yet, `npm run undo` throws it away and you generate again.

## A refusal is an answer

When a rule is broken, the query throws. Drizzle wraps the error of the database in its own, and `brokenRule` in `src/errors.ts` looks inside and gives you the number of the broken rule. Here is a harvest for a plot that may not exist:

```ts
try {
  await db.insert(harvests).values(harvest)
  return { saved: true }
} catch (error) {
  if (brokenRule(error) === FOREIGN_KEY) return { problem: 'no_such_plot' }
  throw error
}
```

The last line matters as much. A full disk is not "no such plot", so every error you did not expect goes on to whoever called you.

Some rules are not about the row you write. Whether a plot is flooded is in the plots table, and there you do have to look first.

## All of it or none of it

A **transaction** makes several statements one change. This moves seeds from one box to another:

```ts
db.transaction((tx) => {
  tx.update(boxes).set({ grams: sql`${boxes.grams} - ${grams}` }).where(eq(boxes.id, from)).run()
  const filled = tx
    .update(boxes)
    .set({ grams: sql`${boxes.grams} + ${grams}` })
    .where(eq(boxes.id, to))
    .returning()
    .get()
  if (!filled) throw new Error(`There is no box ${to}`)
})
```

If the function ends, everything is kept. If it throws, everything is undone. Leaving with `return` keeps what was written so far, so a refusal halfway has to leave with an error. Catch it outside the transaction if the caller should get an answer instead.

Every query in there goes through `tx`, and none has an `await`. This database driver works at once: `.run()` runs a statement, `.get()` gives one row, `.all()` gives a list. The transaction ends when the function gives something back, and an `async` function gives back a promise the first time it waits. The writes after that would be on their own. That is why `npm run types` refuses it: "Sync drivers can't use async functions in transactions!"

A function that should work with `db` as well as with `tx` can take `Pick<typeof db, 'select' | 'insert'>`: the part they have in common.

## Your work in this issue

1. Add the rule about e-mails to `members` in `src/schema.ts`, with a migration, and write `join` in `src/members.ts`.
2. Add the rule about open loans to `loans`, with a migration, and write `lend` in `src/loans.ts`.
3. Write `lendAll` in the same file.

`npm run demo` plays that Saturday again. Until all three tasks are done it stops at the first function that is not written yet.
