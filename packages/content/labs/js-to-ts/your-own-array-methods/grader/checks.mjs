import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { codeOnly, judge } from '../../grading.mjs'

const FILE = 'src/arrays.ts'

const base = (task, id) => ({
  file: FILE,
  task,
  after: Array.from({ length: task - 1 }, (_, i) => i + 1),
  runner: 'grader/run.mjs',
  uses: `grader/types/${id}.uses.ts`,
  misuse: `grader/types/${id}.misuse.ts`
})

/** A case that hands the learner's `fn` to Check's own code in run.mjs, which uses it as `setup` shows. */
const used = (fn, run, setup, expected, hint) => ({
  name: `${setup} gives the right answer`,
  call: fn,
  run,
  setup,
  expected,
  hint
})

/** Adds a failure when Task `task` leaves the work to one of the built-in `methods`. */
async function ownLoop(t, task, fn, methods, details) {
  const source = await readFile(join(t.workspace, FILE), 'utf8')
  const lines = source.split('\n')
  const start = lines.findIndex((line) => new RegExp(`//+\\s*task\\s*${task}\\b`, 'i').test(line))
  if (start === -1) return details
  const next = lines.findIndex((line, i) => i > start && /^\s*\/\/+\s*task\s*\d/i.test(line))
  const code = codeOnly(source).split('\n')
  const builtIn = new RegExp(`\\.\\s*(?:${methods.join('|')})\\b`)
  const at = code.findIndex(
    (line, i) => i >= start && (next === -1 || i < next) && builtIn.test(line)
  )
  if (at === -1) return details
  return [
    ...details,
    {
      name: `${fn} does its own looping`,
      passed: false,
      message: `This line hands the work to a built-in method that does the same job. ${fn} is your own version of it, so go through the list yourself.`,
      output: `line ${at + 1}: ${lines[at].trim()}`
    }
  ]
}

const LOST_TYPE =
  'If a type you wrote names one kind of item, or is unknown, the function forgets or refuses the others. The output says which use.'

export const checks = {
  async 'filter-list'(t) {
    const hint =
      'filterList should give back the items that keep says true for, and only those, in the order of the list.'
    const details = await judge(t, {
      ...base(1, 'filter-list'),
      results: ['filterList'],
      messages: {
        uses: `Check's own code filters telescopes, names and numbers, and the compiler refuses one of them. filterList should work on a list of anything, and what comes out should be a list of the same thing. ${LOST_TYPE}`,
        misuse:
          "Check's own code uses filterList the wrong way, and the compiler lets it through. The list, the item keep is given and the list that comes back should all be about the same type. The output says which use."
      },
      cases: [
        used(
          'filterList',
          'wideOnes',
          'filterList(telescopes, (telescope) => telescope.apertureMm >= 200)',
          [
            { id: 'T-1', name: 'Old Brass', apertureMm: 200 },
            { id: 'T-3', name: 'The Drum', apertureMm: 300 }
          ],
          hint
        ),
        used(
          'filterList',
          'shortNames',
          "filterList(['Vega', 'Betelgeuse', 'Mira'], (name) => name.length < 5)",
          ['Vega', 'Mira'],
          hint
        ),
        used(
          'filterList',
          'nonePass',
          'filterList([12, 45, 30], (minutes) => minutes > 60)',
          [],
          'None of these pass. Whoever called filterList still gets a list, one with nothing in it.'
        ),
        used(
          'filterList',
          'listAfterFilter',
          'const minutes = [12, 45, 30]; filterList(minutes, (each) => each > 20); minutes',
          [12, 45, 30],
          'filterList changed the list it was given. The items that pass go into a new list.'
        )
      ]
    })
    return ownLoop(t, 1, 'filterList', ['filter'], details)
  },

  async 'map-list'(t) {
    const details = await judge(t, {
      ...base(2, 'map-list'),
      results: ['mapList'],
      messages: {
        uses: `Check's own code turns telescopes into names, names into numbers, and uses the position as a number, and the compiler refuses one of them. What change gives back may be another type than what it is given, and it is what the new list holds. ${LOST_TYPE}`,
        misuse:
          "Check's own code uses mapList the wrong way, and the compiler lets it through. change is given an item of the list and a position, and the new list holds what change gives back. The output says which use."
      },
      cases: [
        used(
          'mapList',
          'apertures',
          'mapList(telescopes, (telescope) => telescope.apertureMm)',
          [200, 90, 300],
          'mapList should give back what change gives for every item, in the order of the list.'
        ),
        used(
          'mapList',
          'nextPositions',
          "mapList(['Vega', 'Mira', 'Deneb'], (name, at) => at + 1)",
          [1, 2, 3],
          'Look at the position that change gets: where it starts, and whether it is a number or a text that looks like one.'
        ),
        used(
          'mapList',
          'noItems',
          'mapList([], (name) => name)',
          [],
          'For an empty list, mapList should give back an empty list.'
        )
      ]
    })
    return ownLoop(t, 2, 'mapList', ['map', 'flatMap', 'from'], details)
  },

  async 'find-item'(t) {
    const details = await judge(t, {
      ...base(3, 'find-item'),
      results: ['findItem'],
      messages: {
        uses: `Check's own code finds a telescope, a number and a text, and the compiler refuses one of them. What findItem gives back should be an item of the list, or undefined and nothing else. ${LOST_TYPE}`,
        misuse:
          "Check's own code uses what findItem gives back as if it were always there, or as another type, and the compiler lets it through. The result type should say everything that can come back. The output says which use."
      },
      cases: [
        used(
          'findItem',
          'firstOfTwo',
          'findItem(telescopes, (telescope) => telescope.apertureMm > 100)',
          { id: 'T-1', name: 'Old Brass', apertureMm: 200 },
          'Two telescopes pass this test. findItem should give back the one that comes first in the list.'
        ),
        used(
          'findItem',
          'furtherDown',
          "findItem(telescopes, (telescope) => telescope.name === 'The Drum')",
          { id: 'T-3', name: 'The Drum', apertureMm: 300 },
          'This telescope is the last in the list. An item that does not pass is no reason to stop looking.'
        ),
        used(
          'findItem',
          'firstZero',
          'findItem([7, 0, 3], (minutes) => minutes < 5)',
          0,
          'Two items pass here, and the first of them counts as false in an if. Look at how your code decides that it already has one.'
        ),
        used(
          'findItem',
          'firstEmptyText',
          "findItem(['Nerys', '', 'Wystan'], (observer) => observer !== 'Nerys')",
          '',
          'Two items pass here, and an empty text is as good an item as any other. Look at how your code decides that it already has one.'
        ),
        used(
          'findItem',
          'noneFound',
          "findItem(telescopes, (telescope) => telescope.name === 'Big Ear') === undefined",
          true,
          'When no item passes, findItem should give back undefined.'
        )
      ]
    })
    return ownLoop(t, 3, 'findItem', ['find', 'findLast', 'findIndex'], details)
  },

  async 'reduce-list'(t) {
    const hint =
      'combine should be called once for each item, in order, each time with the result so far first and the item second.'
    const details = await judge(t, {
      ...base(4, 'reduce-list'),
      results: ['reduceList'],
      messages: {
        uses: `Check's own code works a list down to a number, a text and an object, and the compiler refuses one of them. The result may be another type than the items, and start, the result so far and the final result all share it. ${LOST_TYPE}`,
        misuse:
          "Check's own code uses reduceList the wrong way, and the compiler lets it through. start, the result so far and what comes back are one type, and the items are another. The output says which use."
      },
      cases: [
        used(
          'reduceList',
          'sumFromTen',
          'reduceList([5, 20, 7], (sum, seats) => sum + seats, 10)',
          42,
          hint
        ),
        used(
          'reduceList',
          'joined',
          "reduceList(telescopes, (text, telescope) => `${text}[${telescope.id}]`, '')",
          '[T-1][T-2][T-3]',
          `${hint} The first result so far is start, just as it was given.`
        ),
        used(
          'reduceList',
          'nothingToCombine',
          "reduceList([], (text, name) => text + name, 'nobody')",
          'nobody',
          'There is nothing to combine here, so the result is still what it was at the start.'
        ),
        used(
          'reduceList',
          'startsNull',
          "reduceList(['Vega', 'Mira'], (first, name) => (first === null ? name : first), null)",
          'Vega',
          'start is null here, on purpose, and combine should get exactly that the first time. Look at what your code does with start before the loop.'
        )
      ]
    })
    return ownLoop(t, 4, 'reduceList', ['reduce', 'reduceRight'], details)
  },

  async compact(t) {
    const spec = {
      ...base(5, 'compact'),
      results: ['isPresent', 'compact'],
      messages: {
        real: 'isPresent can tell the compiler what a yes means: write that as its result type.',
        uses: "Check's own code uses what is left as if nothing were missing any more, and the compiler refuses it. After an isPresent that says yes, and in the list compact gives back, null and undefined should be gone from the type. The output says which use.",
        misuse:
          "Check's own code uses isPresent or compact the wrong way, and the compiler lets it through. What is left keeps the type the items had. The output says which use."
      },
      cases: [
        used(
          'isPresent',
          'presentOnes',
          "[isPresent(0), isPresent(''), isPresent(false)]",
          [true, true, true],
          'These three are values, even though each counts as false in an if. Only null and undefined are missing.'
        ),
        used(
          'isPresent',
          'missingOnes',
          '[isPresent(null), isPresent(undefined)]',
          [false, false],
          'null and undefined are the two values that mean missing, and isPresent should say no to both.'
        ),
        used(
          'compact',
          'mixedReadings',
          'compact([undefined, 65, null, 0, 30, null])',
          [65, 0, 30],
          'compact should drop what is null or undefined and keep every real reading, in order.'
        ),
        used(
          'compact',
          'emptyNotes',
          "compact(['clear', '', null, 'mist'])",
          ['clear', '', 'mist'],
          'An empty text is not missing. Look at how compact decides what to drop.'
        ),
        used(
          'compact',
          'allMissing',
          'compact([null, undefined])',
          [],
          'When everything is missing, compact should give back an empty list.'
        )
      ]
    }
    const details = await judge(t, spec)
    if (details.every((d) => d.passed)) return details
    // A learner may have taught their own filterList to pass a predicate on; the solution's cannot.
    const own = await judge(t, { ...spec, after: [] })
    return own.every((d) => d.passed) ? own : details
  }
}
