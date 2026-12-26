# Members and their loans

## What you will be able to do

A join answers a question with rows. A screen often wants something else: one member, with their loans inside, and the tool inside each loan. In this issue you tell Drizzle how your tables belong together, and it hands you objects in that shape. By the end you will be able to:

- describe the relations between tables, once
- ask for a row together with everything that belongs to it, in one statement
- pick rows by what belongs to them, and leave out what you do not need

## The request from Hedda

> **Hedda:** When Ines stands at my desk, I want her card. Who she is, everything she ever borrowed, the newest at the top, and what each tool is. In the drawer it was one card. In the computer it is three tables.

You could write it with the joins you know. But look at what comes back for a member with three loans: three rows, with the member's name and email on each, and you still have to fold them into one card. For a member with no loans there is a row full of nulls to catch.

## Rows or objects

Take a music school with `pupils`, `teachers` and `lessons`. A lesson has a `pupilId` and a `teacherId`. The same facts, in two shapes:

```ts
// a join
[
  { pupil: 'Mina', day: '2026-03-02', teacher: 'R. Blum' },
  { pupil: 'Mina', day: '2026-03-09', teacher: 'R. Blum' }
]

// a relational query
{ name: 'Mina', lessons: [{ day: '2026-03-02', teacher: { name: 'R. Blum' } }, ...] }
```

Neither is better. A list where every line is one loan is a join, and so is anything you count or sum. One thing with its parts inside is a relational query.

## Saying what belongs together

Relations live in a file of their own:

```ts
export const relations = defineRelations(schema, (r) => ({
  pupils: {
    lessons: r.many.lessons()
  },
  lessons: {
    pupil: r.one.pupils({
      from: r.lessons.pupilId,
      to: r.pupils.id,
      optional: false
    })
  }
}))
```

Read it from the table you stand on. A pupil has many lessons. A lesson has one pupil, and `from` and `to` say how to find them: from the column on the lesson to the column on the pupil. The other direction needs no columns, because Drizzle turns this one around.

`optional: false` is a promise to TypeScript. Without it, `lesson.pupil` may be `null`, and you have to check every time. `pupilId` is never empty and is a foreign key, so there always is a pupil.

This is not the same as `references`. A foreign key is a rule in the database. A relation is only knowledge for your queries, so it needs no migration.

Last, `db` has to know about it:

```ts
export const db = drizzle({ client, relations })
```

## Asking for the whole thing

Now `db.query` has an entry per table. You describe the object you want, and `with` says what goes inside:

```ts
const pupil = await db.query.pupils.findFirst({
  where: { id: 7 },
  with: { lessons: { orderBy: { day: 'asc' } } }
})
```

`findFirst` gives one object, or `undefined` when nothing fits. `findMany` gives a list. Every level can have its own `with`, `where`, `orderBy` and `columns`, so a lesson can bring its teacher in the same way.

However deep it goes, Drizzle sends one SQL statement. The database builds the nested part and sends it along.

## Two conditions that look alike

The school wants to call every pupil who has lessons to pay for:

```ts
await db.query.pupils.findMany({
  columns: { name: true },
  where: { lessons: { paidOn: { isNull: true } } },
  with: { lessons: { columns: { day: true } } }
})
```

`columns` keeps only what you name. The `where` mentions a relation: it keeps pupils who have at least one lesson that is not paid.

But look at what is inside each pupil. `with` has no condition here, so all their lessons come along, the paid ones too. Which pupils, and which lessons of each pupil, are two separate questions. If you only answer the second, you get every pupil of the school, most of them with an empty list.

## Your work in this issue

1. In `src/relations.ts`, describe the relations, and pass them to `drizzle` in `src/db.ts`.
2. In `src/members.ts`, write `memberCard`.
3. Below it, write `openCards`.

Run `npm run demo` as you go. When a name is wrong, `npm run types` often finds it before the database does.
