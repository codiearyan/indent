# The hold shelf empties on refresh

## Monday morning

The screen finds records now, and staff have started to rely on the hold shelf. On Monday Noor writes again.

> **Noor:** The tablet updated itself overnight and restarted. Every hold from last week is gone, and I have no idea who was promised what. Also, someone added a details panel when you click a title. Nice, but people keep pressing Escape to close it and nothing happens.

Two problems, one idea. State lives in memory, and memory is wiped when the page reloads. The keyboard belongs to the whole page, not to React. Both are things outside React that the screen has to keep in step with. In React, that is the job of an effect.

## Rendering should only describe the screen

A component's body should do one thing: work out what the screen looks like from props and state. It can run many times, at moments you do not choose, so it should not change anything outside itself. Writing to storage, adding a listener to the window, or asking a server are all changes to the world outside. They are called side effects.

`useEffect` is the place for them. You give it a function, and React runs that function after the screen has been updated.

```tsx
import { useEffect } from 'react'

useEffect(() => {
  document.title = `${unread} new messages`
}, [unread])
```

The array at the end is the dependency list. React runs the effect after the first render, and then again only after renders where one of those values changed. An empty array means once, after the first render. No array at all means after every render, which is rarely what you want.

## Saving to the browser

The browser keeps small pieces of text for a page in `localStorage`, and they survive reloads and restarts. It only stores strings, so arrays and objects go through JSON on the way in and out.

```tsx
localStorage.setItem('playlist', JSON.stringify(trackIds))
const back: unknown = JSON.parse(localStorage.getItem('playlist') ?? '[]')
```

Two things in that last line are there for a reason. `getItem` gives back `string | null`, because the key may never have been saved, and `JSON.parse` takes only a string. `?? '[]'` steps in when there is nothing. And `JSON.parse` returns `any`, a type that lets every mistake through, since nobody can know what the text will hold. Writing `unknown` instead makes TypeScript ask you to look before you use it.

Saving the hold shelf is a side effect, so it goes in an effect that depends on the held ids. Every hold and every release changes the ids, and the effect writes them again.

## Reading it back, once

Reading is different. You do not want to read storage on every render; you want the saved value to be the starting value of the state. `useState` accepts a function for exactly this. React calls it only when the state is first created, and uses what it returns.

```tsx
const [volume, setVolume] = useState(() => readSavedVolume())
```

The state takes its type from what the function returns. When `readSavedVolume` says it returns a `number`, `volume` is one.

If you wrote `useState(readSavedVolume())` instead, the function would run on every render and its result would be thrown away after the first. A function passed without calling it runs once.

Saved data cannot be trusted. On a first visit nothing is there and `getItem` returns `null`. Someone may have saved something by hand, or an older version of the screen may have saved a different shape. `JSON.parse` throws on text that is not JSON. Wrap the read in `try` and `catch`, check with `Array.isArray` that you got an array, and fall back to an empty shelf. That check is also what turns `unknown` into something the state accepts. Give the function the return type `string[]`, so everyone who calls it knows what comes out. A damaged value should never stop the counter screen from opening.

## Effects that clean up after themselves

Listening for a key works like this:

```tsx
useEffect(() => {
  function onResize() {
    setWide(window.innerWidth > 900)
  }
  window.addEventListener('resize', onResize)
  return () => window.removeEventListener('resize', onResize)
}, [])
```

The function returned from an effect is its cleanup. React calls it before running the effect again and when the component leaves the screen. Without it, every run adds another listener and none are ever removed. They pile up, each one still reacting to the keyboard long after it should have stopped.

Note that `removeEventListener` only removes the exact function that was added. That is why the listener is defined inside the effect and kept in a variable that both calls use.

A listener with a name of its own has to say which event it takes. For the keyboard that is `KeyboardEvent`, the browser's own type, because `window` sends the browser's event and not one from React:

```tsx
function onKeyUp(event: KeyboardEvent) {
  setLastKey(event.key)
}
```

For the details panel, the effect only needs to listen while a record is open. The open record is kept as `string | null`, an id or nothing. Make the effect depend on it, skip it when nothing is open, and let the cleanup remove the listener when the panel closes.

## Try it

Read the saved shelf when the held state is created, save it in an effect, then add the Escape effect with its cleanup. Hold two records, refresh the Browser panel and see them come back. Open a record and press Escape. The check also counts listeners after several openings, so a missing cleanup will show, and it wants the types to hold.
