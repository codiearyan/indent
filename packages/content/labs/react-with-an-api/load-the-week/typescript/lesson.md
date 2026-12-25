# Loading the workshops

## What you will be able to do

Kilnworth Pottery is the small studio on Saddler Street that runs evening and weekend workshops. Its API is done: it hands out this week's workshops as JSON. What is missing is the screen people book from. You are building it in React, and it starts empty. By the end of this issue you will be able to:

- ask a server for data when a component first appears, and only then
- keep what comes back in state, so React draws it
- tell "nothing has arrived yet" apart from "an empty answer arrived"

## The request from Ivo

Ivo builds the studio's sign-up page. He has the frame of the screen and a card for one workshop, but no workshops.

> **Ivo:** The API already answers `GET /api/workshops` with this week's list. Can the screen ask for it when it opens and show a card for each? And Dilys checked the screen on a slow connection and saw "No workshops this week" for a second before the list appeared. People leave when they read that.

A component so far has drawn what it was given. Now it has to go and get something, and the answer comes later. That changes where the code goes and what the screen shows in the meantime.

## The stand-in API

The real API runs on the studio's own computer. The Browser panel has no server behind it, so this repo ships a stand-in in `server/standIn.ts`. It answers every `fetch` to an address that starts with `/api/`, after a short wait, with this week's workshops from `server/workshops.ts`. That file also says what one workshop is: the type `Workshop`, which `src/App.tsx` already imports. Your code makes real requests with `fetch`, exactly as it would against the real API.

The stand-in writes one line per request to the Browser panel's console, so you can see what your screen asks for and how often. In `server/settings.ts` you can make it slow, or make it fail. You will want that in the next issue.

## Where a request belongs

The body of a component runs every time React draws it. That happens at the start, and again after every state change. Look at this screen for a kiln's firing schedule:

```tsx
type Firing = { kiln: number; startsAt: string }

function Firings() {
  const [firings, setFirings] = useState<Firing[]>([])
  fetch('/api/firings')
    .then((response) => response.json())
    .then((list: Firing[]) => setFirings(list))
  return <FiringList firings={firings} />
}
```

It draws, sends a request, and sets state when the answer comes. Setting state draws it again, which sends another request, which sets state again. It never stops.

Asking a server is a side effect: it reaches outside React. Side effects go in `useEffect`. React runs an effect after it has drawn the screen. The array after the effect says when to run it again: React compares each value in it with the last render, and an empty array means there is nothing that could change, so the effect runs once, after the first render.

```tsx
useEffect(() => {
  fetch('/api/firings')
    .then((response) => response.json())
    .then((list: Firing[]) => setFirings(list))
}, [])
```

Leave the array out entirely and the effect runs after every render, which brings back the same loop.

The part in angle brackets, `<Firing[]>`, says what the state will hold. TypeScript takes the type of a state from its starting value, and an empty array says nothing about what goes in later. Without that part it is a list of `never`, a list nothing fits in: `setFirings(list)` is underlined, and so is the `kiln` of a firing when you read it.

## Two promises

`fetch` returns a promise, and when the server answers it resolves with a `Response`. The body has not been read yet. `response.json()` reads it and returns a second promise, which resolves with the parsed value. That is why there are two `then` calls. Putting `response.json()` itself into state would put a promise there, not a list.

`response.json()` gives you `any`, a type that lets every mistake through, because TypeScript cannot see what a server will send. `(list: Firing[])` is where you say it. That is your word and not a check: if the server sends something else, TypeScript does not notice. Say it once, right where the data comes in, and everything after it is typed.

When the list arrives and goes into state, React draws the component again, and this time the list is there to map over. Each item of a list needs a `key` that stays the same between renders; an id from the server is the usual choice.

## Not here yet, or empty

Before the answer arrives the component still has to draw something. If the state starts as an empty array, the first render cannot tell "no answer yet" from "the answer was an empty list", and a screen that says "nothing here" for each case is wrong half the time.

Start from a value that says "not here yet" instead. `null` is common: `useState<Firing[] | null>(null)`, then draw the list or the empty line only once the value is an array. The type names both, because from `null` alone TypeScript concludes that the state is always `null`.

```tsx
{
  firings !== null && firings.length === 0 && <p>No firings booked.</p>
}
```

Leave out the first check and `firings` is underlined as possibly `null`.

## Your work in this issue

Everything happens in `src/App.tsx`. `WorkshopCard` is written for you. First ask for the workshops once, when the screen opens, and keep them in state. Then draw a card for each. Last, make the empty line wait for an answer. Check reads your types too: a task turns green only when the code works and TypeScript has nothing to report. The editor underlines what it finds, and `npm run types` in the terminal lists what is still open.

The screen runs in the Browser panel and reloads when you save. Keep its console open: one request line when the screen opens is right, a stream of them is the loop above. To see the gap before the answer, set `delayMs` in `server/settings.ts` to 3000 and save.
