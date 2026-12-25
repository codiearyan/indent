import { call, judge } from '../../grading.mjs'

const FILE = 'src/sightings.ts'

const types = (task) => ({
  uses: `grader/types/${task}.uses.ts`,
  misuse: `grader/types/${task}.misuse.ts`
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

const sighting = (observer, minutes) => ({
  id: 'S-301',
  object: 'Neptune',
  kind: 'planet',
  observer,
  minutes,
  magnitude: 7.8
})

export const checks = {
  'total-minutes'(t) {
    return judge(t, {
      file: FILE,
      task: 1,
      results: ['totalMinutes'],
      ...types('total-minutes'),
      cases: [
        call(
          'totalMinutes',
          [[]],
          0,
          'A night without sightings has a total too. NaN or undefined means the adding never got a number to start from.'
        ),
        call(
          'totalMinutes',
          [[sighting('Tove', 35)]],
          35,
          'For one sighting, the total is its own minutes.'
        ),
        call(
          'totalMinutes',
          [[sighting('Tove', 35), sighting('Nerys', 5), sighting('Tove', 80)]],
          120,
          'totalMinutes should add up the minutes of every sighting in the list.'
        )
      ]
    })
  },

  brightest(t) {
    const NIGHT = 'a galaxy at 8.4, a planet at -4.1 and a cluster at 3.7'
    return judge(t, {
      file: FILE,
      task: 2,
      nonNull: true,
      runner: 'grader/run.mjs',
      results: ['brightest'],
      ...types('brightest'),
      messages: {
        misuse:
          "Check's own code uses brightest the wrong way, and the compiler lets it through. The output says which use. Think of the night of clouds: the result type has to say what comes back then."
      },
      cases: [
        used(
          'brightest',
          'lowest',
          `The object of brightest(...) for ${NIGHT}`,
          'Venus',
          'Compare the magnitudes: the lowest is the brightest, and a magnitude can be below 0.'
        ),
        used(
          'brightest',
          'faint',
          'The object of brightest(...) for a galaxy at 8.4 and a planet at 5.7',
          'Uranus',
          'Nothing in this log is brighter than 0, and one of the two is still the brightest. Look at what your code compares the first sighting with.'
        ),
        used(
          'brightest',
          'tie',
          'The id of brightest(...) for S-211 and S-212, both of Venus at -4.1',
          'S-211',
          'Two sightings are equally bright here. The one that comes first in the list should win.'
        ),
        used(
          'brightest',
          'nothingSeen',
          'String(brightest([]))',
          'undefined',
          'For a night without sightings there is no brightest one, and the task says what comes back then.'
        ),
        used(
          'brightest',
          'order',
          'brightest(log), then the ids in log',
          ['S-201', 'S-202', 'S-203'],
          'Check looked at the list after the call, and its order had changed. Some list methods work on the list itself, for everybody who holds it.'
        )
      ]
    })
  },

  'names-where'(t) {
    const LOG = 'the log of a galaxy (55 min), Venus (5 min) and the Beehive (20 min)'
    return judge(t, {
      file: FILE,
      task: 3,
      runner: 'grader/run.mjs',
      results: ['namesWhere'],
      ...types('names-where'),
      messages: {
        misuse:
          "Check's own code uses namesWhere the wrong way, and the compiler lets it through. The type of the test says what it takes and what it gives back. The output says which use."
      },
      cases: [
        used(
          'namesWhere',
          'quickLooks',
          `namesWhere(log, (entry) => entry.minutes <= 20), with ${LOG}`,
          ['Venus', 'Beehive'],
          'Only the names of the sightings that pass the test belong in the list, in the order of the log, with nothing else in between.'
        ),
        used(
          'namesWhere',
          'everyName',
          `namesWhere(log, () => true), with ${LOG}`,
          ['Whirlpool Galaxy', 'Venus', 'Beehive'],
          'This test says true for every sighting, so every object should be in the list.'
        ),
        used(
          'namesWhere',
          'noNames',
          "namesWhere(log, (entry) => entry.kind === 'nebula'), with no nebula in the log",
          [],
          'No sighting passes this test, so the list should be empty.'
        )
      ]
    })
  },

  'minutes-by-observer'(t) {
    return judge(t, {
      file: FILE,
      task: 4,
      results: ['minutesByObserver'],
      ...types('minutes-by-observer'),
      messages: {
        uses: "Check's own code reads the minutes of an observer by name, and the compiler refuses it. The result type should be an object with any text as its keys and numbers as its values. The output says which use."
      },
      cases: [
        call(
          'minutesByObserver',
          [[sighting('Tove', 35), sighting('Bram', 5), sighting('Tove', 80)]],
          { Tove: 115, Bram: 5 },
          'Each observer should be there once, with all of their minutes added up. A total that shows as null here is NaN: the first minutes of an observer were added to nothing.'
        ),
        call(
          'minutesByObserver',
          [[sighting('Bram', 0), sighting('Odalys', 12)]],
          { Bram: 0, Odalys: 12 },
          'An observer who looked for 0 minutes was there too, and belongs in the answer.'
        ),
        call(
          'minutesByObserver',
          [[]],
          {},
          'Without sightings there are no observers, so the answer is an empty object.'
        )
      ]
    })
  }
}
