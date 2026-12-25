# Changing tools

## What you will be able to do

Rows do not stay as they were added. Tools break, prices go up, and some things leave for good. By the end of this issue you will be able to:

- change one row and see what it became
- let the database work out a new value from the old one
- remove rows, and know exactly what you removed
- keep a missing `where` from costing you the whole table

## The request from Marek

Marek repairs the tools at the bench in the back.

> **Marek:** I want to mark a tool broken, with a word about why, and mark it fixed when it is. When it works again my old note has to go, or Odile tells people the belt is torn when I put a new one on yesterday. She also wants more deposit on the power tools. And what I can't repair goes to the scrap yard, so take those off and give me the names. I have to load them in the van.

Three kinds of change: one row, many rows at once, and rows that disappear.

## Changing a row

Take the depot of a small bus company:

```ts
const rows = await db
  .update(buses)
  .set({ inService: false, fault: 'Door sticks' })
  .where(eq(buses.id, 7))
  .returning()
```

`set` takes the columns that change, and the others keep their value. `returning()` works as it does for an insert: a list of the rows as they are now. When no bus has number 7, nothing changes, the list is empty, and that is not an error.

Two values look alike in `set` and do different things:

- `fault: null` writes `null` into the column. The bus has no fault any more.
- `fault: undefined` leaves the column out of the SQL. Whatever was there stays.

So a value that is only sometimes given can go into `set` as it is. When it is missing, that column is left alone.

## Letting the database do the sum

Every bus on line 12 gets two more seats. You could read the buses, add 2 in JavaScript and write each one back. That is a trip per bus. Worse, between your read and your write somebody else may change the same row, and you would write your old number over theirs.

SQL can work with the value that is in the row at that moment:

```ts
const result = await db
  .update(buses)
  .set({ seats: sql`${buses.seats} + 2` })
  .where(eq(buses.line, 12))
// { changes: 4, lastInsertRowid: 0 }
```

This is the same `sql` template as in the search. The column becomes its name, and a value from a variable goes in as `${more}` and travels safely beside the SQL. One statement changes every row that fits, all of them or none.

Do not forget the word `sql` in front. A plain template text is just a text. `npm run types` points at it, but SQLite does not: it puts the text into your number column without a complaint.

Without `returning()` you get the report again. `changes` is the number of rows the statement touched. It may be a `bigint` for TypeScript, so use `Number(...)` when you hand it on.

## Removing rows

```ts
await db.delete(buses).where(eq(buses.id, 7))
```

The report tells you whether there was such a bus: `changes` is 1 or 0. A delete that finds nothing succeeds too, so only that number knows the difference.

`returning` works here as well, and it is your last chance to see the rows. Give it an object to get only some columns:

```ts
const gone = await db.delete(buses).where(eq(buses.line, 12)).returning({ plate: buses.plate })
// [{ plate: 'LK 204' }, { plate: 'LK 198' }]
```

Asking first and deleting afterwards is not the same. A bus could change in between, and then your list and the table tell two stories. The order of the list is not promised, so sort it when it matters.

## The where you forgot

This is a complete statement, and it runs:

```ts
await db.delete(buses)
```

Every bus is gone. TypeScript does not mind and the database does not ask. An update without `where` is just as quiet: every row gets the new value. The same happens when the condition turns out to be `undefined`, because that is no condition at all.

Two habits help. Write the `where` before you fill in the rest. And when you are not sure of a condition, run it in a `select` first and look at what it finds.

## Your work in this issue

Everything is in `src/tools.ts`. Import what you need from `drizzle-orm`, as before.

1. `setWorking` marks a tool broken or fixed.
2. `raiseDeposits` puts the deposit of one kind of tool up.
3. `removeTool` and `removeBroken` take tools off the list.

`npm run demo` starts from the same eight tools every time, so nothing you delete is lost. It prints the table after each step.
