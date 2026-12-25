# Finding tools

## What you will be able to do

Until now you could only ask for everything. In this issue you ask for less, and the database does the looking. By the end you will be able to:

- pick out one row, or the rows that fit what somebody asks
- build a query from conditions that may or may not be there
- search for a text that people type, whatever signs are in it
- hand out a long list a page at a time

## The request from Odile

> **Odile:** Wren Castell was at the desk: "I need something to cut a hedge, under thirty pounds." I read the whole list from top to bottom while three people waited. Let me look a tool up by its number or by a piece of its name, or by kind and deposit. And I want to pin the newest tools on the door, a few on every sheet.

You could read every row and filter the list in JavaScript. With eight tools nobody would notice. But then every question carries the whole table out of the database, and next year the table is longer. Say what you want in the query and only the answer travels.

## Conditions are functions

Think of the noticeboard in a village shop:

```ts
import { and, asc, eq, gte } from 'drizzle-orm'

const cheapFirst = await db
  .select()
  .from(notices)
  .where(and(eq(notices.topic, 'for sale'), gte(notices.pricePence, 100)))
  .orderBy(asc(notices.pricePence))
```

`eq`, `gte`, `lte` and their family each make one condition. `and` ties them together, `desc` turns an order round. A query has one `where`: a second one replaces the first.

A select always gives a list. When you look for one row, the list has one item or none, and `const [notice] = await ...` takes the first or gives `undefined`.

## Conditions that may be missing

`and` skips every `undefined` it is given:

```ts
const about = topic === undefined ? undefined : eq(notices.topic, topic)
const rows = await db.select().from(notices).where(and(about, gte(notices.pricePence, 100)))
```

With no topic, that part is simply not in the SQL. When everything is `undefined`, there is no `where` at all and you get every row.

Be exact about what "missing" means. `if (price)` is false for `undefined`, but also for `0`, and zero is a price somebody can ask for.

## Searching for what people type

SQL compares a text with a pattern using `LIKE`. In a pattern `%` stands for any number of signs and `_` for exactly one, and SQLite takes `A` and `a` as the same letter. So `like(notices.title, 'bike%')` finds every title that starts with "bike" or "Bike".

But people type those signs too. Somebody who searches for `100% wool` means a percent sign. SQL lets you name one sign that switches off the meaning of the next:

```sql
where title like '100!% wool%' escape '!'
```

The first `%` is a plain sign now and the last one still means "anything".

The `like` of Drizzle has no place for `escape`. When a method is missing, write that piece in SQL yourself with the `sql` template:

```ts
const start = typed.replaceAll('%', '!%')
const rows = await db
  .select()
  .from(notices)
  .where(sql`${notices.title} like ${start + '%'} escape '!'`)
```

This handles only the percent sign, and only the start of a title. `_` needs the same. So does `!` itself, because now it means something too, and it has to go first: otherwise you would double the ones you have just put in.

A column inside `${}` becomes its name. Any other value becomes a `?` in the SQL and travels beside it, so a quote in the text can never break the statement or add to it. For that to work, a `${}` must not stand between quotes of its own.

## A page at a time

`limit(20)` stops after twenty rows and `offset(40)` skips forty first. Together they cut a page out of a list. Work out how many rows come before a page: before page 1 there are none.

A page only means something when the order is fixed. Suppose five notices went up on the same day and you sort by day alone. Then the database may put those five in any order, and in another order for the next page. One notice shows up twice and another never. Add a second thing to sort by that no two rows share:

```ts
.orderBy(asc(notices.pinnedOn), asc(notices.id))
```

## Your work in this issue

All four functions are in `src/tools.ts`. Import what you need from `drizzle-orm` as you go.

1. `toolById` finds one tool.
2. `searchTools` looks for a piece of a name.
3. `findTools` answers Wren's question.
4. `newestTools` makes the sheets for the door.

Run `npm run demo` after each one. It stops at the first function that is not written yet.
