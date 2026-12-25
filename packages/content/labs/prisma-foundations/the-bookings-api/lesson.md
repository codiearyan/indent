# The bookings API

## What you will be able to do

The diary is right, quick, and safe from double bookings, but only a script on this computer can use it. In this issue you open a door to it. By the end you will be able to:

- write routes that read from the address and from a body
- check what strangers send before it reaches the database
- answer each outcome with the status that fits it
- keep the details of an error where only you can read them

## The request from Rosalind

> **Rosalind:** The people who make our website need a way to ask for free vans and to send me bookings. And Tomasz wants to cancel from his phone when he is out in the field. Can they all use your diary? Not directly, please. I have seen what people type.

## A route is a question and its answer

An API is a program that waits for requests. Express is a library for writing one. A **route** says which method and which address it answers, and with what. This is the boat hire at the lake:

```ts
app.get('/boats', async (req, res) => {
  res.json(await findBoats({}))
})

app.get('/boats/:id', async (req, res) => {
  res.json(await boatById(Number(req.params.id)))
})
```

`res.json` sends a value as JSON, with status 200. What stands in the place of `:id` is in `req.params.id`. What comes after a question mark is in `req.query`: for `/boats?seats=4&sail=false` it holds `seats` and `sail`.

## Everything in an address is text

`seats` above is not 4, it is `'4'`. And `sail` is `'false'`, a text with five letters, which counts as true in an `if`. So every value needs two steps: is it one you allow, and what is it as a real number or boolean?

```ts
const { sail } = req.query
if (sail !== undefined && sail !== 'true' && sail !== 'false') {
  res.status(400).json({ message: 'sail is true or false' })
  return
}
```

`undefined` means nobody asked, which is not the same as a wrong answer. `status` sets the number before `json` sends the rest. And `return` ends the route: without it the code goes on, and tries to answer a second time.

If you refuse in many places, write a small function for it that takes `res: Response`, a type from `express`.

The same goes for a body. `express.json()` at the top of the app reads the JSON of a request into `req.body`. TypeScript cannot know what is in it, because it comes from outside. Without a body, `req.body` is `undefined`.

## The status is the short answer

A program reads the status first, and often nothing else:

| Status | Says                                              |
| ------ | ------------------------------------------------- |
| 200    | here it is                                        |
| 201    | something new was made                            |
| 204    | done, and there is nothing to send                |
| 400    | your request is wrong, change it                  |
| 404    | there is no such thing                            |
| 409    | your request is fine, but it clashes with another |
| 500    | something broke here, and it is not your fault    |

`res.status(204).end()` sends an answer without a body.

The difference between 400 and 409 is what a person does next. After a 400 the website marks a field in red. After a 409 it offers another weekend.

A stay of no nights is wrong whatever is in the diary, so you can say so at once. Other answers only the database knows, and it tells you as in the last issue, with a `sqlState`.

## When something breaks

One day the database will fail in the middle of a request. An error that leaves a route goes to Express, also from an `async` one. Unless it is told that it runs in production, Express answers with a page that shows the error and the files it came from. That tells strangers how your program is built, and a website cannot read it.

An **error handler** takes its place. It is a function with four parameters, and Express knows it by that number, so all four stay even if you do not use them:

```ts
app.use((error: unknown, req: Request, res: Response, next: NextFunction) => {
  console.error(error)
  res.status(500).json({ message: 'Something went wrong at the boat hire' })
})
```

It hears of errors from everything **above** it, so it goes last. The terminal gets the whole error, and the person who asked gets one plain sentence.

Not every error that arrives there is yours. When a body is not JSON, `express.json()` throws an error with a `status` of 400. That one is a mistake of the sender.

## Your work in this issue

1. In `src/app.ts`, write `GET /pitches` and `GET /pitches/:id`. The queries are ready in `src/pitches.ts`, and `src/values.ts` has three small functions that check values.
2. In the same file, write `POST /bookings`, on top of the `book` you know.
3. In `src/bookings.ts`, write `cancel`. Then add its route and the error handler to `src/app.ts`.

`npm run demo` sends requests to your API and prints every answer. `npm start` keeps it on until you press Ctrl+C.

The diary has a front door now, but no lock: whoever reaches it can cancel any stay. It listens only on your computer. Before it goes on the internet, people have to show who they are.
