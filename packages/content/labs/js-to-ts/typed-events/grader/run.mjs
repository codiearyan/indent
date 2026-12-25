// Each export takes the learner's function and uses it the way Check's own code would. The tasks
// that are handed an emitter get this one, so they do not depend on the learner's.
function plainEmitter() {
  const live = []
  return {
    on(event, listener) {
      const entry = { event, listener }
      live.push(entry)
      return () => {
        const at = live.indexOf(entry)
        if (at !== -1) live.splice(at, 1)
      }
    },
    emit(event, data) {
      const now = live.filter((one) => one.event === event)
      for (const one of now) one.listener(data)
      return now.length
    },
    listening: () => live.length
  }
}

/** A number to compare, or the word undefined, which would not reach the learner by itself. */
const said = (count) => (count === undefined ? 'undefined' : count)

const now = (promise) =>
  Promise.race([promise, new Promise((resolve) => setTimeout(resolve, 0, 'still waiting'))])

// Task 1
export const bothHear = (announce) => {
  const heard = []
  const listeners = {
    parking: [(free) => heard.push(`gate ${free}`), (free) => heard.push(`desk ${free}`)],
    lost: [(thing) => heard.push(`lost ${thing}`)]
  }
  return [said(announce(listeners, 'parking', 14)), ...heard]
}
export const noList = (announce) => announce({ parking: [() => {}] }, 'lost', 'a mitten')
export const emptyList = (announce) => announce({ parking: [] }, 'parking', 3)

// Task 2
export const twoListeners = (createEmitter) => {
  const heard = []
  const emitter = createEmitter()
  emitter.on('parking', (free) => heard.push(`gate ${free}`))
  emitter.on('parking', (free) => heard.push(`desk ${free}`))
  emitter.on('lost', (thing) => heard.push(`lost ${thing}`))
  return [said(emitter.emit('parking', 14)), ...heard]
}
export const nobody = (createEmitter) => createEmitter().emit('lost', 'a mitten')
export const twoEmitters = (createEmitter) => {
  const heard = []
  const north = createEmitter()
  const south = createEmitter()
  north.on('parking', (free) => heard.push(`north ${free}`))
  south.on('parking', (free) => heard.push(`south ${free}`))
  south.emit('parking', 5)
  return heard
}
export const offTwice = (createEmitter) => {
  const heard = []
  const emitter = createEmitter()
  emitter.on('parking', (free) => heard.push(`gate ${free}`))
  const off = emitter.on('parking', (free) => heard.push(`desk ${free}`))
  emitter.on('parking', (free) => heard.push(`cafe ${free}`))
  off()
  off()
  emitter.emit('parking', 6)
  return heard
}
export const offInside = (createEmitter) => {
  const heard = []
  const emitter = createEmitter()
  const off = emitter.on('parking', (free) => {
    heard.push(`gate ${free}`)
    off()
  })
  emitter.on('parking', (free) => heard.push(`desk ${free}`))
  emitter.emit('parking', 6)
  emitter.emit('parking', 5)
  return heard
}

// Task 3
export const twice = (once) => {
  const heard = []
  const emitter = plainEmitter()
  once(emitter, 'parking', (free) => heard.push(free))
  emitter.emit('parking', 14)
  emitter.emit('parking', 13)
  return heard
}
export const offBefore = (once) => {
  const heard = []
  const emitter = plainEmitter()
  const off = once(emitter, 'parking', (free) => heard.push(free))
  off()
  emitter.emit('parking', 14)
  return heard
}
export const announcesAgain = (once) => {
  const heard = []
  const emitter = plainEmitter()
  once(emitter, 'parking', (free) => {
    heard.push(free)
    if (heard.length < 5) emitter.emit('parking', free - 1)
  })
  emitter.emit('parking', 14)
  return heard
}
export const othersStay = (once) => {
  const heard = []
  const emitter = plainEmitter()
  emitter.on('parking', (free) => heard.push(`desk ${free}`))
  once(emitter, 'parking', () => {})
  emitter.emit('parking', 14)
  emitter.emit('parking', 13)
  return heard
}

// Task 4
export const anyWillDo = (waitFor) => {
  const emitter = plainEmitter()
  const promise = waitFor(emitter, 'parking')
  emitter.emit('parking', 0)
  emitter.emit('parking', 9)
  return now(promise)
}
export const firstThatPasses = (waitFor) => {
  const emitter = plainEmitter()
  const promise = waitFor(emitter, 'parking', (free) => free > 10)
  for (const free of [4, 10, 12, 30]) emitter.emit('parking', free)
  return now(promise)
}
export const nonePasses = (waitFor) => {
  const emitter = plainEmitter()
  const promise = waitFor(emitter, 'parking', (free) => free > 10)
  emitter.emit('parking', 4)
  return now(promise)
}
export const nobodyLeft = async (waitFor) => {
  const emitter = plainEmitter()
  const promise = waitFor(emitter, 'parking', (free) => free > 10)
  emitter.emit('parking', 4)
  const before = emitter.listening()
  emitter.emit('parking', 12)
  await now(promise)
  return [before, emitter.listening()]
}

// Task 5
export const eachHears = (onMany) => {
  const heard = []
  const emitter = plainEmitter()
  onMany(emitter, {
    parking: (free) => heard.push(`parking ${free}`),
    lost: (thing) => heard.push(`lost ${thing}`)
  })
  emitter.emit('lost', 'a mitten')
  emitter.emit('parking', 14)
  return heard
}
export const allOff = (onMany) => {
  const emitter = plainEmitter()
  const off = onMany(emitter, { parking: () => {}, lost: () => {}, shuttle: () => {} })
  const before = emitter.listening()
  off()
  return [before, emitter.listening()]
}
export const onlyOwn = (onMany) => {
  const heard = []
  const emitter = plainEmitter()
  emitter.on('parking', (free) => heard.push(`gate ${free}`))
  const off = onMany(emitter, { parking: (free) => heard.push(`desk ${free}`) })
  off()
  emitter.emit('parking', 14)
  return heard
}
export const noneGiven = (onMany) => {
  const emitter = plainEmitter()
  const off = onMany(emitter, { parking: undefined })
  off()
  return emitter.listening()
}
