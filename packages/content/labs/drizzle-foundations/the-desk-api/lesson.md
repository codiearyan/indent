# The desk API

## What you will be able to do

In this last issue you put a door in front of your functions, so that a phone can use them too. By the end you will be able to:

- turn the texts of a web request into values your queries can trust
- give every refusal an answer with the right status, a refusal by the database included
- change a row only if it is still in the state you expect, in one statement

## The request from Hedda

A friend of Hedda's is making a small app for the members.

> **Hedda:** People ring me to ask whether the ladder is in. The app could tell them, and they could take a tool and bring it back without queueing. But an app sends all sorts of things, I am told. If it sends nonsense, it should hear what was wrong. And if something breaks on our side, it need not hear our secrets.

`findTools`, `toolById` and `lend` are written. What is missing is the part between them and the web.

## A route in Express

Express is a library that listens for web requests. You give it a method, an address and a function, and it calls the function when a request fits both. That is a **route**. This one belongs to a garden society:

```ts
app.get('/plots/:number', async (req, res) => {
  const plot = await plotByNumber(Number(req.params.number))
  if (!plot) return res.status(404).json({ error: { code: 'not_found' } })
  res.json(plot)
})
```

`req` is the request that came in. What the client sent is in three places: `req.params` for the parts of the address with a colon, `req.query` for what comes after the `?`, and `req.body` for the JSON of a POST. None of it is checked.

`res` is your answer. `res.json(value)` sends it with status 200, and `res.status(...)` before it picks another one. Answer every request exactly once: without an answer the client keeps waiting, and after one you leave the function, as the `return` in the third line does.

`app.use(...)` is for code that is not about one address. Express goes through `createApp` from top to bottom, so its place matters. `app.use(readJson)` stands before the routes: it fills `req.body`, and answers 400 by itself when a body is not JSON.

## Texts are not values

In an address everything is text. `Number(req.params.number)` trusts it too much: `Number('ten')` is `NaN`, and `Number('')` is `0`, which looks like a real answer. A filter given twice arrives as a list. So check first, and convert after:

```ts
const digits = (text: unknown) =>
  typeof text === 'string' && /^\d+$/.test(text) ? Number(text) : undefined
```

For a text that must be one of a few, the table knows the list. `plots.soil.enumValues` is `['clay', 'sand', 'loam']`, and searching in it gives you a value with the right type:

```ts
const soil = plots.soil.enumValues.find((one) => one === req.query.soil)
```

A filter that is missing is fine. A filter that is wrong gets a 400, with the name of the field, so whoever wrote the app knows where to look. Mind the `0` as well: `if (metres)` skips it.

A JSON body has real numbers, so there `Number.isInteger(value)` is the question. `isDay` in `src/values.ts` does the same for days. Without a body, `req.body` is `undefined`, and `req.body ?? {}` gives you something safe to take fields from.

## Every answer has a status

- **200**: it worked. **201**: it worked, and something new was made.
- **400**: the request makes no sense.
- **404**: the thing is not there.
- **409**: it makes sense, but not in the state things are in.
- **500**: something broke on our side.

`lend` gives you some refusals as answers. One comes as an error: a tool or a member that is not there breaks a `FOREIGN_KEY` rule. `brokenRule` from the last issue finds it, and you throw the rest again. Asking for the tool and the member first is fine too.

## The condition goes into the change

Two gardeners want plot 7, and only one can have it. As with the last drill, looking first is not enough. Say in the change what must still be true:

```ts
const [plot] = await db
  .update(plots)
  .set({ holder: name })
  .where(and(eq(plots.number, 7), isNull(plots.holder)))
  .returning()
```

The first gardener gets the row back. For the second nothing matches, nothing changes, and `plot` is `undefined`. Now you can look at which reason it was: no such plot, or one that is taken.

## When something breaks

Express hands an error from an `async` route to an **error handler**, a function with four parameters that comes after all routes. Without one, Express answers with a page that shows the error, and the error of a failed query has the whole SQL in it.

```ts
const onError: ErrorRequestHandler = (error, req, res, next) => {
  // print it for yourself, then answer without it
}
app.use(onError)
```

The type comes from the same import as `Express`. Keep all four parameters, used or not: they are how Express tells it from a route.

## Your work in this issue

1. In `src/app.ts`, write the two routes for tools.
2. Write `POST /loans`.
3. Write `takeBack` in `src/loans.ts` and its route, then the error handler.

`npm run demo` starts the API, sends it nine requests and prints the answers. After that, `npm start` keeps it open at `http://127.0.0.1:4180/tools` for your own browser, until you press Ctrl+C.
