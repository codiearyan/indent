// The hill's announcements. Run them with: node src/emitter.ts
// Check their types with: npm run types
//
// 1. Tell everyone who listens
// 2. An emitter
// 3. Hear it once
// 4. Wait for it
// 5. Listen to many at once
//
// NightEvents is what can happen on a star night: the name of each event, and the data that comes
// with it. The helpers you write must work for any set of events, not only for this one.

export type NightEvents = {
  sighting: { object: string; minutes: number }
  clouds: number
  closing: string
}

// What a listener is: a function that is called with an event's data.
export type Listener<Data> = (data: Data) => void

// Task 1: Tell everyone who listens
// Listeners<Events> has a list of listeners per event. An event nobody listens to may have no list.
// announce(listeners, event, data) calls them and gives back how many there were.
export type Listeners<Events> = { [Name in keyof Events]?: Listener<Events[Name]>[] }

export function announce<Events, Name extends keyof Events>(
  listeners: Listeners<Events>,
  event: Name,
  data: Events[Name]
): number {
  const list = listeners[event] ?? []
  for (const listener of list) listener(data)
  return list.length
}

const signs: Listeners<NightEvents> = {
  clouds: [
    (percent) => console.log('Front desk: clouds', percent),
    (percent) => console.log('Dome: clouds', percent)
  ]
}
console.log('Heard by', announce(signs, 'clouds', 70))
console.log('Heard by', announce(signs, 'closing', 'Good night'))

// Task 2: An emitter
// Emitter<Events> has two functions, on and emit. createEmitter() makes one that nobody listens to
// yet. on gives back a function that takes the listener off again.
export type Emitter<Events> = {
  on<Name extends keyof Events>(event: Name, listener: Listener<Events[Name]>): () => void
  emit<Name extends keyof Events>(event: Name, data: Events[Name]): number
}

export function createEmitter<Events>(): Emitter<Events> {
  const listeners: Listeners<Events> = {}
  return {
    on(event, listener) {
      listeners[event] = [...(listeners[event] ?? []), listener]
      return () => {
        listeners[event] = listeners[event]?.filter((one) => one !== listener)
      }
    },
    emit(event, data) {
      return announce(listeners, event, data)
    }
  }
}

const hill = createEmitter<NightEvents>()
// When createEmitter is written, take the // off these lines.
const quiet = hill.on('closing', (words) => console.log('Gate:', words))
hill.emit('closing', 'Last look, please')
quiet()
hill.emit('closing', 'Good night')

// Task 3: Hear it once
// once(emitter, event, listener) listens to one announcement and no more. It gives back a function
// that switches the listener off before it has heard anything.
export function once<Events, Name extends keyof Events>(
  emitter: Emitter<Events>,
  event: Name,
  listener: Listener<Events[Name]>
): () => void {
  const off = emitter.on(event, (data) => {
    off()
    listener(data)
  })
  return off
}

const dome = createEmitter<NightEvents>()
once(dome, 'sighting', (sighting) => console.log('First tonight:', sighting.object))
// When once is written, take the // off these lines.
dome.emit('sighting', { object: 'Saturn', minutes: 25 })
dome.emit('sighting', { object: 'Ring Nebula', minutes: 40 })

// Task 4: Wait for it
// waitFor(emitter, event, test) gives back a promise of the data of the next announcement that
// passes the test. Without a test, any announcement will do.
export function waitFor<Events, Name extends keyof Events>(
  emitter: Emitter<Events>,
  event: Name,
  test?: (data: Events[Name]) => boolean
): Promise<Events[Name]> {
  return new Promise((resolve) => {
    const off = emitter.on(event, (data) => {
      if (test && !test(data)) return
      off()
      resolve(data)
    })
  })
}

const roof = createEmitter<NightEvents>()
const clear = waitFor(roof, 'clouds', (percent) => percent < 20)
// When waitFor is written, take the // off these lines.
clear.then((percent) => console.log('Open the roof, clouds are down to', percent))
roof.emit('clouds', 60)
roof.emit('clouds', 15)

// Task 5: Listen to many at once
// onMany(emitter, handlers) is given an object with a listener under the name of each event you
// care about. It gives back one function that switches them all off.
export function onMany<Events>(
  emitter: Emitter<Events>,
  handlers: { [Name in keyof Events]?: Listener<Events[Name]> }
): () => void {
  const offs: (() => void)[] = []
  for (const event in handlers) {
    const listener = handlers[event]
    if (listener) offs.push(emitter.on(event, listener))
  }
  return () => {
    for (const off of offs) off()
  }
}

const desk = createEmitter<NightEvents>()
const allQuiet = onMany(desk, {
  clouds: (percent) => console.log('Desk: clouds', percent),
  closing: (words) => console.log('Desk:', words)
})
// When onMany is written, take the // off these lines.
desk.emit('clouds', 35)
allQuiet()
desk.emit('closing', 'Good night')
