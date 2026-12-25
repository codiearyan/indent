import { judge } from '../../grading.mjs'

const FILE = 'src/emitter.ts'

const files = (task) => ({
  file: FILE,
  runner: 'grader/run.mjs',
  uses: `grader/types/${task}.uses.ts`,
  misuse: `grader/types/${task}.misuse.ts`
})

/** A case that hands the learner's function to the export `run` of run.mjs. */
const use = (call, name, run, expected, setup, hint) => ({ name, call, run, expected, setup, hint })

export const checks = {
  announce(t) {
    return judge(t, {
      ...files('announce'),
      task: 1,
      results: ['announce'],
      messages: {
        uses: 'Check makes a Listeners for events of its own, and calls announce with them. The compiler refuses one of those uses, and the output shows which. An event may have no list at all, and its listeners take the data of that event.',
        misuse:
          "Check's own code pairs an event with a listener or with data that belongs to another event, and the compiler lets it through. The data has to follow the one name in the call, not any name of Events. The output says which use."
      },
      cases: [
        use(
          'announce',
          'Every listener of the event hears it, in order',
          'bothHear',
          [2, 'gate 14', 'desk 14'],
          "Two listeners of 'parking' and one of 'lost'.\nannounce(listeners, 'parking', 14), then what was heard:",
          'announce should call the listeners of the event it is given, the first in the list first, and give back how many it called. Listeners of other events stay quiet.'
        ),
        use(
          'announce',
          'An event without a list',
          'noList',
          0,
          "Nobody ever listened to 'lost'.\nannounce(listeners, 'lost', 'a mitten')",
          'This event has no list at all. Then nobody is called, and announce still gives back a number.'
        ),
        use(
          'announce',
          'An event with an empty list',
          'emptyList',
          0,
          "announce({ parking: [] }, 'parking', 3)",
          'The list of this event is there but empty, so announce called nobody. What it gives back should say so.'
        )
      ]
    })
  },

  emitter(t) {
    return judge(t, {
      ...files('emitter'),
      task: 2,
      after: [1],
      results: ['createEmitter'],
      messages: {
        uses: 'Check makes an emitter for events of its own, listens and announces, and the compiler refuses one of those uses. The output shows which. on takes a listener for the data of the event it names, and gives back a function.',
        misuse:
          "Check's own code uses an emitter with a name that is not an event, or with the data of another event, and the compiler lets it through. on and emit each need a type parameter for the one name in the call. The output says which use."
      },
      cases: [
        use(
          'createEmitter',
          'Listeners hear their own event, in order',
          'twoListeners',
          [2, 'gate 14', 'desk 14'],
          "Two listeners on 'parking' and one on 'lost'.\nemitter.emit('parking', 14), then what was heard:",
          'emit should reach every listener of that event, in the order they were added, and give back how many heard. Look at how on keeps a second listener beside the first.'
        ),
        use(
          'createEmitter',
          'An event nobody listens to',
          'nobody',
          0,
          "createEmitter().emit('lost', 'a mitten')",
          'Nobody listens to this event yet. emit should still give back a number, the way announce does.'
        ),
        use(
          'createEmitter',
          'Two emitters know nothing of each other',
          'twoEmitters',
          ['south 5'],
          "Two emitters, north and south, with a listener on 'parking' each.\nsouth.emit('parking', 5) is heard by:",
          'Only the listener of the emitter that announces should hear it. Each call of createEmitter should make a store of listeners of its own.'
        ),
        use(
          'createEmitter',
          'Off takes away one listener, and twice does no harm',
          'offTwice',
          ['gate 6', 'cafe 6'],
          "The gate, the desk and the cafe listen to 'parking'. The desk's off() is called twice.\nemitter.emit('parking', 6) is heard by:",
          'After its off function ran, only that one listener should be gone, however often off is called. Look at what a second call takes away when the listener is not in the list any more.'
        ),
        use(
          'createEmitter',
          'Off in the middle of an announcement',
          'offInside',
          ['gate 6', 'desk 6', 'desk 5'],
          "The gate calls its own off() as soon as it hears something. The desk listens after it.\nemitter.emit('parking', 6), then emitter.emit('parking', 5):",
          'If a case above fails too, start there. The gate took itself off in the middle of an announcement, and the desk should not miss anything because of that. When a list changes while a loop goes through it, the loop loses its place. Leave that list as it is, and put a new one in its place.'
        )
      ]
    })
  },

  'once-on'(t) {
    return judge(t, {
      ...files('once-on'),
      task: 3,
      after: [1, 2],
      results: ['once'],
      messages: {
        misuse:
          "Check's own code calls once with a name that is not an event, or with a listener for the data of another event, and the compiler lets it through. The emitter, the name and the listener have to be tied together. The output says which use."
      },
      cases: [
        use(
          'once',
          'Only the first announcement is heard',
          'twice',
          [14],
          "once(emitter, 'parking', listener)\nemitter.emit('parking', 14), then emitter.emit('parking', 13). The listener heard:",
          'The listener should hear the first announcement, and be switched off by then for every later one.'
        ),
        use(
          'once',
          'Switched off before it heard anything',
          'offBefore',
          [],
          "const off = once(emitter, 'parking', listener)\noff()\nemitter.emit('parking', 14). The listener heard:",
          'once gives back a function. When that runs before the first announcement, the listener should hear nothing at all.'
        ),
        use(
          'once',
          'A listener that announces the same event again',
          'announcesAgain',
          [14],
          "The listener itself calls emitter.emit('parking', ...).\nemitter.emit('parking', 14). The listener heard:",
          'This listener announces the same event while it is being called, and it heard its own announcement. Look at what comes first: calling the listener, or switching it off.'
        ),
        use(
          'once',
          'Other listeners stay',
          'othersStay',
          ['desk 14', 'desk 13'],
          "The desk listens with emitter.on, and another listener with once.\nTwo announcements. The desk heard:",
          'once should only switch off its own listener. Somebody who listens with on goes on hearing everything.'
        )
      ]
    })
  },

  'wait-for'(t) {
    return judge(t, {
      ...files('wait-for'),
      task: 4,
      after: [1, 2, 3],
      results: ['waitFor'],
      messages: {
        uses: "Check waits for events of its own, with a test and without one, and the compiler refuses one of those uses. The output shows which. The promise should bring the data of the event it was asked for, and the test is given that same data.",
        misuse:
          "Check's own code waits for a name that is not an event, or treats the data as the data of another event, and the compiler lets it through. The output says which use."
      },
      cases: [
        use(
          'waitFor',
          'Without a test, the next one counts',
          'anyWillDo',
          0,
          "waitFor(emitter, 'parking')\nemitter.emit('parking', 0), then emitter.emit('parking', 9). The promise brought:",
          'Without a test, the promise should bring the data of the very next announcement, whatever that data is. A 0 is data too.'
        ),
        use(
          'waitFor',
          'With a test, the first that passes counts',
          'firstThatPasses',
          12,
          "waitFor(emitter, 'parking', (free) => free > 10)\nAnnounced: 4, 10, 12, 30. The promise brought:",
          'With a test, the promise should bring the data of the first announcement the test says true for, and skip those before it.'
        ),
        use(
          'waitFor',
          'Nothing passed yet',
          'nonePasses',
          'still waiting',
          "waitFor(emitter, 'parking', (free) => free > 10)\nAnnounced: 4. The promise:",
          'Nothing passed the test yet, so the promise should not have brought anything.'
        ),
        use(
          'waitFor',
          'It stops listening once it has its data',
          'nobodyLeft',
          [1, 0],
          "waitFor(emitter, 'parking', (free) => free > 10)\nHow many listen after 4 was announced, and after 12:",
          'waitFor should go on listening until an announcement passes the test, and take its listener off at that point. A listener that is left behind is called for the rest of the night.'
        )
      ]
    })
  },

  'on-many'(t) {
    return judge(t, {
      ...files('on-many'),
      task: 5,
      after: [1, 2, 3, 4],
      results: ['onMany'],
      messages: {
        uses: "Check hands onMany listeners for some of the events of an emitter of its own, and the compiler refuses one of those uses. The output shows which. Events may be left out, and each listener takes the data of the event it stands under.",
        misuse:
          "Check's own code hands onMany a listener under a name that is not an event, or one that takes the data of another event, and the compiler lets it through. Each listener's type has to follow the name it stands under. The output says which use."
      },
      cases: [
        use(
          'onMany',
          'Each listener hears its own event',
          'eachHears',
          ['lost a mitten', 'parking 14'],
          "onMany(emitter, { parking: ..., lost: ... })\nemitter.emit('lost', 'a mitten'), then emitter.emit('parking', 14). Heard:",
          'Every listener in the object should be put on the emitter, under its own name.'
        ),
        use(
          'onMany',
          'One function switches all of them off',
          'allOff',
          [3, 0],
          'const off = onMany(emitter, { parking, lost, shuttle })\nHow many listen before off() and after it:',
          'The function onMany gives back should switch off every listener it put on, not only the last one or the first.'
        ),
        use(
          'onMany',
          'Listeners that were there already stay',
          'onlyOwn',
          ['gate 14'],
          "The gate listens with emitter.on. onMany adds the desk, and its off() is called.\nemitter.emit('parking', 14) is heard by:",
          'Only the listeners onMany put on itself should go. The gate was there before and still wants to hear.'
        ),
        use(
          'onMany',
          'A name with nothing under it',
          'noneGiven',
          0,
          'const off = onMany(emitter, { parking: undefined })\noff()\nHow many listen now:',
          'An event may be left out, so there may be undefined under its name. That is not a listener, so nothing should be put on the emitter for it.'
        )
      ]
    })
  }
}
