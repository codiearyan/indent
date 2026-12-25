import { call, judge } from '../../grading.mjs'

const task = (number, id) => ({
  file: 'src/groups.ts',
  task: number,
  after: Array.from({ length: number - 1 }, (_, i) => i + 1),
  runner: 'grader/run.mjs',
  uses: `grader/types/${id}.uses.ts`,
  misuse: `grader/types/${id}.misuse.ts`
})

// Check's list, for a case that would otherwise name bookings the learner never saw.
const BOOKINGS = [
  "// B-31: Tamsin Oke, friday, 2 seats",
  "// B-32: Bram Holt, sunday, 4 seats",
  "// B-33: Tamsin Oke, friday, 1 seat"
]
const TYPED =
  'Write a type after the name of the variable and a colon, so the compiler checks what you put in it.'

/** A case that hands the learner's `fn` to Check's own code in run.mjs, which uses it as `setup` shows. */
const used = (fn, run, setup, expected, hint) => ({
  name: `${setup} gives the right answer`,
  call: fn,
  run,
  setup: (/\bbookings\b/.test(setup) ? [...BOOKINGS, setup] : [setup]).join('\n'),
  expected,
  hint
})

const seen = (id, object, kind) => ({ id, object, kind })

export const checks = {
  partition(t) {
    return judge(t, {
      ...task(1, 'partition'),
      results: ['partition'],
      messages: {
        uses: "Check's own code splits a list and takes the two halves apart, and the compiler refuses it. partition should work on a list of anything, and both halves hold the same type as the list. The output says which use.",
        misuse:
          "Check's own code uses partition the wrong way, and the compiler lets it through. The result type should say that there are exactly two lists, and what is in them. The output says which use."
      },
      cases: [
        used(
          'partition',
          'wordLengths',
          "partition(['Vega', 'Betelgeuse', 'Mira', 'Aldebaran'], (name) => name.length > 5)",
          [
            ['Betelgeuse', 'Aldebaran'],
            ['Vega', 'Mira']
          ],
          'partition should give back what passes the test first and the rest second, each in the order of the list.'
        ),
        used(
          'partition',
          'allPass',
          'partition([3, 8], (seats) => seats > 0)',
          [[3, 8], []],
          'Everything passes here. There are still two lists, and what passed belongs in the first.'
        ),
        used(
          'partition',
          'emptySplit',
          'partition([], () => true)',
          [[], []],
          'An empty list still splits into two lists.'
        )
      ]
    })
  },

  'unique-by'(t) {
    return judge(t, {
      ...task(2, 'unique-by'),
      results: ['uniqueBy'],
      messages: {
        uses: "Check's own code uses keys that are text, numbers, and true or false, and the compiler refuses one of them. A key may be of any type, and what comes out is a list of what went in. The output says which use.",
        misuse:
          "Check's own code uses uniqueBy the wrong way, and the compiler lets it through. What comes out is a list of items, not of keys, and toKey is given an item. The output says which use."
      },
      cases: [
        used(
          'uniqueBy',
          'oneEach',
          'uniqueBy(bookings, (booking) => booking.name)',
          [
            { id: 'B-31', name: 'Tamsin Oke', night: 'friday', seats: 2 },
            { id: 'B-32', name: 'Bram Holt', night: 'sunday', seats: 4 }
          ],
          'Two of the three bookings have the same name. uniqueBy should keep the first item of each key, whole and in order.'
        ),
        used(
          'uniqueBy',
          'numberAndText',
          "uniqueBy([4, '4', 9, 4, '9', '4'], (table) => table)",
          [4, '4', 9, '9'],
          'A number and the text that looks like it are two different keys. Look at where you keep the keys you have seen, and what happens to a number there.'
        ),
        used(
          'uniqueBy',
          'falseKeys',
          'uniqueBy([0, 1, 2, 3], (n) => n % 2 === 0)',
          [0, 1],
          'The keys here are true and false. Each is a key like any other, and the first item with each should stay.'
        ),
        used(
          'uniqueBy',
          'objectWords',
          "uniqueBy(['toString', 'Vega', 'constructor', 'Vega'], (name) => name)",
          ['toString', 'Vega', 'constructor'],
          'Every plain object already has a few words in it before you put anything there. Look at where you keep the keys you have seen.'
        )
      ]
    })
  },

  'key-by'(t) {
    return judge(t, {
      ...task(3, 'key-by'),
      results: ['keyBy'],
      messages: {
        uses: "Check's own code makes a Map with text as keys and one with numbers, looks things up in both, and the compiler refuses one of them. The Map's keys have the type toKey gives back, and its values the type of the items. The output says which use.",
        misuse:
          "Check's own code uses the result of keyBy the wrong way, and the compiler lets it through. The type of the Map should name the type of its keys and of its values, both taken from the call. The output says which use."
      },
      cases: [
        used(
          'keyBy',
          'byId',
          '[...keyBy(bookings, (booking) => booking.id)]',
          [
            ['B-31', { id: 'B-31', name: 'Tamsin Oke', night: 'friday', seats: 2 }],
            ['B-32', { id: 'B-32', name: 'Bram Holt', night: 'sunday', seats: 4 }],
            ['B-33', { id: 'B-33', name: 'Tamsin Oke', night: 'friday', seats: 1 }]
          ],
          'keyBy should give back a Map with one entry for each key: the key, and the whole item it belongs to.'
        ),
        used(
          'keyBy',
          'lastOneStays',
          "keyBy(bookings, (booking) => booking.name).get('Tamsin Oke')?.id",
          'B-33',
          'Two bookings share this key. The later one in the list should be the one that stays.'
        ),
        used(
          'keyBy',
          'numberKeys',
          "[...keyBy(['Mira', 'Deneb'], (name) => name.length)]",
          [
            [4, 'Mira'],
            [5, 'Deneb']
          ],
          'The keys here are numbers, and they should still be numbers in the Map.'
        )
      ]
    })
  },

  'count-by'(t) {
    const hint =
      'countBy should give an object with every key that came up and how many items had it, the first one included. NaN means that something was added to a count that was not there yet.'
    return judge(t, {
      ...task(4, 'count-by'),
      results: ['countBy'],
      messages: {
        real: TYPED,
        uses: "Check's own code counts things by a night, by a name and by a word of their own, and reads the counts, and the compiler refuses one of them. toKey may give back any text, and the result is an object with those keys and numbers. The output says which use.",
        misuse:
          "Check's own code reads a count that may not be there, or one that never can be, and the compiler lets it through. The result type should know which keys are possible and that each may be missing. The output says which use."
      },
      cases: [
        used(
          'countBy',
          'nights',
          'countBy(bookings, (booking) => booking.night)',
          { friday: 2, sunday: 1 },
          hint
        ),
        used(
          'countBy',
          'firstLetters',
          "countBy(['Vega', 'Mira', 'Mizar', 'Merak'], (name) => name[0])",
          { V: 1, M: 3 },
          hint
        ),
        used(
          'countBy',
          'noBookings',
          "countBy([], () => 'friday')",
          {},
          'With nothing to count, no key came up, so the object should be empty.'
        )
      ]
    })
  },

  'group-by'(t) {
    return judge(t, {
      ...task(5, 'group-by'),
      results: ['groupBy', 'screenLine'],
      nonNull: true,
      messages: {
        real: TYPED,
        uses: "Check's own code groups bookings by night and stars by any text, reads a group after making sure it is there, and asks for a line of the screen, and the compiler refuses one of them. The output says which use.",
        misuse:
          "Check's own code reads a group that may not be there, or asks for a kind that does not exist, and the compiler lets it through. The types should know which groups are possible, and that any of them may be missing. The output says which use."
      },
      cases: [
        // First, because a screenLine that crashes also crashes the demo lines: this is the call to show.
        call(
          'screenLine',
          [[seen('S-202', 'Pleiades', 'cluster')], 'galaxy'],
          'galaxy: none',
          'Nobody saw one of this kind, so there is no group for it. The line should still be there, and say so in the way the task shows.'
        ),
        used(
          'groupBy',
          'groupedNames',
          "groupBy(['Vega', 'Mira', 'Deneb', 'Mizar'], (name) => name[0])",
          { V: ['Vega'], M: ['Mira', 'Mizar'], D: ['Deneb'] },
          'groupBy should give every key a list of all the items that have it, in the order of the list.'
        ),
        used(
          'groupBy',
          'groupedBookings',
          'groupBy(bookings, (booking) => booking.night)',
          {
            friday: [
              { id: 'B-31', name: 'Tamsin Oke', night: 'friday', seats: 2 },
              { id: 'B-33', name: 'Tamsin Oke', night: 'friday', seats: 1 }
            ],
            sunday: [{ id: 'B-32', name: 'Bram Holt', night: 'sunday', seats: 4 }]
          },
          'The groups should hold the whole items, just as they were in the list.'
        ),
        call(
          'screenLine',
          [
            [
              seen('S-201', 'Orion Nebula', 'nebula'),
              seen('S-202', 'Pleiades', 'cluster'),
              seen('S-203', 'Eagle Nebula', 'nebula')
            ],
            'nebula'
          ],
          'nebula: Orion Nebula, Eagle Nebula',
          'screenLine should give the kind, a colon and a space, then the objects of that kind with a comma and a space between them.'
        ),
        call(
          'screenLine',
          [[], 'planet'],
          'planet: none',
          'On a cloudy night there are no sightings at all, and every line should still be there.'
        )
      ]
    })
  }
}
