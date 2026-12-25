# Finding a pitch

## What you will be able to do

So far you read whole tables. A campsite with seven pitches survives that, but the questions at the desk are smaller: this pitch, those pitches, the ones that fit. By the end of this issue you will be able to:

- ask for one row, and handle the answer "there is none"
- search in text without the special signs biting you
- build a query out of filters that may or may not be there

## The request from Rosalind

The phone rings while she talks to you.

> **Rosalind:** A family with a van. "A pitch with power, under thirty pounds." So I run my finger down the page. The next one says "the one with the meadow in its name", and the one after that only wants to hear about the cabins. Every caller asks for something else, and I want one place to type it in.

Tomasz has gone along the hedge and noted which pitches have a socket. That is the new field `power` in the contract. It is there already, so run `npm run setup` once and you can start.

## One row or none

The example for this issue is a village library with a model `Book`: a unique `title`, a `shelf`, a number of `pages` and a yes or no called `lent`.

```ts
const book = await db.orm.public.Book.where({ title: 'Knots' }).first()
// { id: 8, title: 'Knots', shelf: 'craft', pages: 96, lent: false }
```

`where` says which rows, and an object means "this field has this value". `first()` asks the database for one row and gives you that row, or `null` when there is none. `all()` always gives a list, so with it the reader who wants one book gets a box with one book in it.

Your code could also load every book and look for the right one with `find`. The result is the same and the work is not: every book travels, each time, to throw all but one away.

For anything other than "equal to", `where` takes a function:

```ts
.where((book) => book.pages.lte(200))
```

`lte` is "less than or equal", and next to it are `lt`, `gte`, `gt` and `neq`.

## Text and its special signs

`like` and `ilike` compare text with a pattern. In a pattern, `%` stands for any text at all and `_` for exactly one sign. `ilike` does not look at capitals.

```ts
.where((book) => book.title.ilike('%knot%'))  // Knots, More knots, KNOTTING
```

Now somebody types `100%` in the search box, because the book is called "100% wool". The pattern becomes `%100%%`, and that also finds "1001 nights". Type only `_` and you get every book there is. No error, just wrong answers.

A backslash in front of a sign switches its meaning off: the pattern `%100\%%` finds only titles with `100%` in them. So the text a person typed needs a backslash before each `%` and `_`, and before each backslash too, because that one has a meaning now as well.

`replace` can do that to several signs at once. This puts a star in front of every vowel:

```ts
'knots and bows'.replace(/[aeiou]/g, '*$&') // 'kn*ots *and b*ows'
```

Between `[` and `]` are the signs to look for, and `$&` is the one that was found. Mind that a backslash is special in JavaScript too. In a string and in a regular expression you write two to get one.

## Filters that may be missing

A query is a value until you send it, so you can keep adding to it. Every method gives you a new query and leaves the old one as it was, so go on with the one you got. `with` hands you the query so far, and you either give it back with something added, or give back `false` or `undefined` to leave it alone:

```ts
const books = await db.orm.public.Book.with(
  (query) => shelf !== undefined && query.where({ shelf })
)
  .with((query) => pages !== undefined && query.where((book) => book.pages.gte(pages)))
  .orderBy([(book) => book.shelf.asc(), (book) => book.title.asc()])
  .all()
```

Filters added one after the other must all be true.

It is tempting to write `where({ shelf })` and hope that a missing shelf means "any shelf". Prisma refuses that with an error: a filter that disappears by itself has emptied tables before.

And why `!== undefined`, when `pages && ...` is shorter? Because `0` and `false` count as "no" in JavaScript. Somebody who asks for the books that are _not_ lent would get all of them. `npm run types` complains about that short form for a number or a yes or no, but it says nothing about an `if` of your own.

`orderBy` takes a list here. The second rule only decides between rows that are equal in the first. Without it, those rows come in whatever order the database likes that day.

## Your work in this issue

All of it is in `src/pitches.ts`. Run `npm run setup` once, then `npm run demo` after each task.

1. Write `pitchNamed`, for the caller who knows the name.
2. Write `searchPitches`, for the caller who knows half of it.
3. Write `findPitches`, for the family with the van.
