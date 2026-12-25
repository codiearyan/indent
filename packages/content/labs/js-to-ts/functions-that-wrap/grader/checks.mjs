import { judge } from '../../grading.mjs'

const FILE = 'src/wrap.ts'

const base = (task, number) => ({
  file: FILE,
  task: number,
  runner: 'grader/run.mjs',
  results: [task],
  uses: `grader/types/${task}.uses.ts`,
  misuse: `grader/types/${task}.misuse.ts`,
  casts: true
})

/** Cases that hand the learner's `fn` to run.mjs, which uses it the way `setup` shows. */
const cases = (fn, list) =>
  list.map(([name, run, setup, expected, hint]) => ({ name, call: fn, run, setup, expected, hint }))

export const checks = {
  pipe(t) {
    return judge(t, {
      ...base('pipe', 1),
      messages: {
        uses: "Check's own code pipes two functions that fit together, and the compiler refuses it. Three types take part: what goes in, what passes from the first function to the second, and what comes out. Any of them can differ from the others. The output says which use.",
        misuse:
          "Check's own code pipes functions that do not fit, or uses the piped function the wrong way, and the compiler lets it through. What the first gives must be what the second takes. The output says which use."
      },
      cases: cases('pipe', [
        [
          'The value goes through both functions',
          'halfAsText',
          'const label = pipe((pence) => pence / 2, (pence) => `${pence}p`)\n[label(900), label(50)]',
          ['450p', '25p'],
          'The function pipe gives back should give what second makes of the answer of first, for every value it is called with.'
        ],
        [
          'The first function runs first',
          'inOrder',
          'pipe((seats) => seats + 3, (seats) => seats * 10)(2)',
          50,
          'The answer fits the two functions in the other order. Which one should get the value itself, and which one the answer?'
        ],
        [
          'A piped function can be piped again',
          'pipedTwice',
          "pipe(pipe((name) => name.trim(), (name) => name.length), (length) => length > 4)('  Ada  ')",
          false,
          'What pipe gives back should be a plain function of one value, so it can be piped again.'
        ]
      ])
    })
  },

  once(t) {
    return judge(t, {
      ...base('once', 2),
      messages: {
        uses: "Check's own code wraps functions with different arguments and answers, and the compiler refuses it. What once gives back should take what fn takes and give what fn gives. The output says which use.",
        misuse:
          "Check's own code calls a wrapped function the wrong way, and the compiler lets it through. The types of the arguments and of the answer got lost between fn and the function you give back. The output says which use."
      },
      cases: cases('once', [
        [
          'The first call runs fn, and later calls give the same answer',
          'onceAnswer',
          "const ring = once((gate, times) => `${gate} x${times}`)\n[ring('North', 2), ring('South', 5), how often it ran]",
          ['North x2', 'North x2', 'ran: 1'],
          'The first call should pass all of its arguments to fn. Every later call should give that same answer without running fn.'
        ],
        [
          'A function that gives nothing back runs once too',
          'onceNothing',
          'const close = once(() => undefined)\nclose() three times, then: how often it ran',
          'ran: 1',
          'Here fn has run and its answer was undefined. How does your function tell that apart from fn that has not run yet?'
        ],
        [
          'Two wrapped functions do not mix',
          'onceApart',
          "const lights = once(() => 'lights'), heating = once(() => 'heating')\n[lights(), heating(), lights()]",
          ['lights', 'heating', 'lights'],
          'Each call of once should have a memory of its own. Look at where the variables that remember are made.'
        ],
        [
          'fn waits for the first call',
          'onceLazy',
          "once(() => 'open'), never called, then: how often it ran",
          'ran: 0',
          'fn ran before anybody called the function once gives back. Wrapping should only get it ready.'
        ]
      ])
    })
  },

  memoize(t) {
    const again = (what) =>
      `fn ran again for a value it had already answered, because its answer was ${what}. Ask whether the value was seen before, not what its answer looks like.`
    const twice = (answer) =>
      `const look = memoize(() => ${answer})\nlook('T-9'), look('T-9'), then: how often it ran`
    return judge(t, {
      ...base('memoize', 3),
      messages: {
        uses: "Check's own code memoizes functions of text, of a number and of a telescope, and the compiler refuses one of them. fn may take any type of value and give any type of answer. The output says which use.",
        misuse:
          "Check's own code calls a memoized function the wrong way, and the compiler lets it through. The types of the value and of the answer should be the ones fn has. The output says which use."
      },
      cases: cases('memoize', [
        [
          'fn runs once for each value',
          'memoSame',
          "const lengthOf = memoize((name) => name.length)\n[lengthOf('Mars'), lengthOf('Neptune'), lengthOf('Mars'), how often it ran]",
          [4, 7, 4, 'ran: 2'],
          'A new value should run fn. A value that came by before should get its own answer back without running fn.'
        ],
        ['An answer of 0 is remembered', 'memoZero', twice('0'), 'ran: 1', again('0')],
        ['An answer of false is remembered', 'memoFalse', twice('false'), 'ran: 1', again('false')],
        [
          'An answer of undefined is remembered',
          'memoNothing',
          twice('undefined'),
          'ran: 1',
          again('undefined')
        ],
        [
          'Two objects are two values',
          'memoObjects',
          "const nameOf = memoize((telescope) => telescope.name)\n[nameOf({ id: 'T-1', name: 'Old Brass' }), nameOf({ id: 'T-2', name: 'Night Gull' })]",
          ['Old Brass', 'Night Gull'],
          'A second telescope got the answer of the first. The keys of a plain object are always text, and as text every telescope looks the same. Remember the answers in something that takes any value as its key.'
        ],
        [
          'Two sets are two values',
          'memoSets',
          "const sizeOf = memoize((seats) => seats.size)\n[sizeOf(new Set(['A1'])), sizeOf(new Set(['A1', 'A2']))]",
          [1, 2],
          'A second Set got the answer of the first. Not every value can be written out as text: as text or as JSON, one Set looks like another. Remember each answer under the value itself.'
        ],
        [
          'Two memoized functions do not mix',
          'memoApart',
          "const upper = memoize((text) => text.toUpperCase()), first = memoize((text) => text[0])\n[upper('moon'), first('moon')]",
          ['MOON', 'm'],
          'Each call of memoize should have a memory of its own. Look at where the place that remembers is made.'
        ]
      ])
    })
  },

  debounce(t) {
    return judge(t, {
      ...base('debounce', 4),
      messages: {
        uses: "Check's own code debounces functions with different arguments, and the compiler refuses it. What debounce gives back should take what fn takes. The output says which use.",
        misuse:
          "Check's own code calls a debounced function the wrong way, and the compiler lets it through. The arguments should have the types fn asks for, and the call gives nothing back, because fn runs later. The output says which use."
      },
      cases: cases('debounce', [
        [
          'Quick calls end in one run',
          'burst',
          "const find = debounce(fn, 300)\nfind('mo') at 0 ms, find('moo') at 100 ms, find('moon') at 350 ms",
          ['find at 650 ms'],
          'fn should run one time, a full wait after the last call. More than one run means an earlier wait was not called off. A run that comes too early means a call did not start the wait again.'
        ],
        [
          'Calls with a pause between them each count',
          'pauses',
          "const find = debounce(fn, 300)\nfind('moon') at 0 ms, find('mars') at 500 ms",
          ['find at 300 ms', 'find at 800 ms'],
          'The first wait was over before the second call came, so both calls should end in a run, each after the wait that debounce was given.'
        ],
        [
          'fn gets the arguments of the last call',
          'allArguments',
          "const book = debounce(fn, 50)\nbook('Ada Fenn', 2) and book('Ada Fenn', 4), both at 0 ms",
          ['book(Ada Fenn, 4)'],
          'fn should get all the arguments of the last call, not of an earlier one. If they are missing, look at what you hand to setTimeout: it calls a function, and it does not know about your arguments.'
        ],
        [
          'Two debounced functions do not disturb each other',
          'apart',
          "const find = debounce(fn, 300), save = debounce(fn, 100)\nfind('moon') and save('B-12'), both at 0 ms",
          ['save at 100 ms', 'find at 300 ms'],
          'Each call of debounce should have a timer of its own. Look at where the variable that holds the timer is made.'
        ]
      ])
    })
  }
}
