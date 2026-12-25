# The desk API

## What you will be able to do

Everything the desk can do lives in functions now. In this last issue you put a door in front of them, so that a phone can use them too. By the end you will be able to:

- turn the texts of a web request into values your queries can trust
- give every refusal an answer with the right status, a refusal by the database included
- change a row only if it is still in the state you expect, in one statement

## The request from Odile

A friend of Odile's is making a small app for the members.

> **Odile:** People ring me to ask whether the ladder is in. The app could tell them, and they could take a tool and bring it back without queueing. But an app sends all sorts of things, I am told. If it sends nonsense, it should hear what was wrong. And if something breaks on our side, it need not hear our secrets.

The queries are written: `src/tools.ts` and `lend` in `src/loans.ts` are the ones you know. What is missing is the part between them and the web.

## A route in Express

Express calls your function when a request fits a method and an address. This is a route of a garden society:

```ts
app.get('/plots/:number', async (req, res) => {
  const plot = await plotByNumber(Number(req.params.number))
  if (!plot) return res.status(404).json({ error: { code: 'not_found' } })
  res.json(plot)
})
```

What the client sent is in three places: `req.params` for the parts of the address with a colon, `req.query` for what comes after the `?`, and `req.body` for the JSON of a POST. `res.json(value)` answers with status 200, and `res.status(...)` before it picks another one. After an answer, leave the function: the `return` in the third line does that.

## Texts are not values

In an address everything is text. `Number(req.params.number)` above trusts it too much: `Number('ten')` is `NaN`, and `Number('')` is `0`, which looks like a real answer. A filter given twice arrives as a list. So check first, and convert after:

```ts
const digits = (text: unknown) =>
  typeof text === 'string' && /^\d+$/.test(text) ? Number(text) : undefined
```

For a text that must be one of a few, the table knows the list. `plots.soil.enumValues` is `['clay', 'sand', 'loam']`, and searching in it gives you a value with the right type:

```ts
const soil = plots.soil.enumValues.find((one) => one === req.query.soil)
```

A filter that is missing and a filter that is wrong are two different things. The first is fine. The second gets a 400, with the name of the field, so whoever wrote the app knows where to look. Mind the `0` as well: it is a number like any other, and `if (metres)` skips it.

A JSON body has real numbers, so there `Number.isInteger(value)` is the question. `isDay` in `src/values.ts` does the same for days. When a request has no body at all, `req.body` is `undefined`, and `req.body ?? {}` gives you something safe to take fields from.

## Every refusal has a status

- **400**: the request makes no sense.
- **404**: the thing is not there.
- **409**: it makes sense, but not in the state things are in.

`lend` gives you some refusals as answers. One comes as an error: a tool or a member that is not there breaks a `FOREIGN_KEY` rule. You know `brokenRule` from the last issue, so you can give that one an answer and throw the rest again. Asking for the tool and the member before you lend is fine too.

## The condition goes into the change

Two gardeners want plot 7, and only one can have it. Do not read it first and change it after. Say in the change what must still be true:

```ts
const [plot] = await db
  .update(plots)
  .set({ holder: name })
  .where(and(eq(plots.number, 7), isNull(plots.holder)))
  .returning()
```

The database does this in one go. The first gardener gets the row back. For the second nothing matches, nothing changes, and `plot` is `undefined`. Now you can look, calmly, at which reason it was: no such plot, or one that is taken.

## When something breaks

Express hands an error from an `async` route to an **error handler**, a function with four parameters that comes after all routes. Without one, Express answers with a page that shows the error, and the error of a failed query has the whole SQL in it.

```ts
const onError: ErrorRequestHandler = (error, req, res, next) => {
  // print it for yourself, then answer without it
}
app.use(onError)
```

The type comes from the same import as `Express`. The four parameters matter, used or not: that is how Express tells it from a route.

## Your work in this issue

1. In `src/app.ts`, write the two routes for tools.
2. Write `POST /loans`.
3. Write `takeBack` in `src/loans.ts` and its route, then the error handler.

`npm run demo` starts the API, sends it nine requests and prints the answers. After that, `npm start` keeps it open at `http://127.0.0.1:4180/tools` for your own browser, until you press Ctrl+C.
