import { call, judge } from '../../grading.mjs'
import { forgottenEvent } from './grow.mjs'

const FILE = 'src/results.ts'

const types = (task) => ({
  uses: `grader/types/${task}.uses.ts`,
  misuse: `grader/types/${task}.misuse.ts`
})

const good = (value) => ({ ok: true, value })
const bad = (reason) => ({ ok: false, reason })

export const checks = {
  'result-type'(t) {
    return judge(t, {
      file: FILE,
      task: 1,
      results: ['ok', 'fail'],
      ...types('result-type'),
      messages: {
        uses: "Check's own code makes results with ok and fail, puts them where a Result of a number, of text or of an object is asked for, and reads them after asking for ok. The compiler refuses one of these. A bad result has no value, so it should fit a Result of anything. The output says which use.",
        misuse:
          "Check's own code makes or reads a Result the wrong way, and the compiler lets it through. There are two shapes, told apart by ok, and each has only what belongs to it. The output says which use."
      },
      cases: [
        call(
          'ok',
          [{ name: 'Ivo Brandt', seats: 5 }],
          good({ name: 'Ivo Brandt', seats: 5 }),
          'ok should give back a good result with the value it was given, whatever that is.'
        ),
        call('ok', [0], good(0), 'ok should give back a good result, for a value of 0 too.'),
        call(
          'fail',
          ['dome is stuck'],
          bad('dome is stuck'),
          'fail should give back a bad result, with the text it was given as the reason and no value.'
        )
      ]
    })
  },

  'value-or'(t) {
    const kept =
      'This is a good result, so its value should come back, even when that value looks like nothing. Look at what your code asks before it picks the fallback.'
    return judge(t, {
      file: FILE,
      task: 2,
      after: [1],
      results: ['valueOr'],
      ...types('value-or'),
      messages: {
        uses: "Check's own code uses valueOr on results of a number, of text and of an object, and uses what comes back as that type. The compiler refuses one of them. What comes back should have the type of the value. The output says which use.",
        misuse:
          "Check's own code uses valueOr the wrong way, and the compiler lets it through. The first argument is a Result, and the fallback has the same type as the value in it. The output says which use."
      },
      cases: [
        call('valueOr', [good('Saturn'), 'Moon'], 'Saturn', 'A good result has a value, and that value should come back.'),
        call('valueOr', [bad('clouds'), 'Moon'], 'Moon', 'A bad result has no value, so the fallback should come back.'),
        call('valueOr', [good(0), 12], 0, kept),
        call('valueOr', [good(''), 'nobody'], '', kept),
        call('valueOr', [good(false), true], false, kept),
        call('valueOr', [good(null), 'nobody'], null, kept)
      ]
    })
  },

  async 'read-booking'(t) {
    const seats =
      'Compare the seats in this text with the last line of the table. A number of seats has to be a number, a whole one, and enough for somebody to sit on.'
    const details = await judge(t, {
      file: FILE,
      task: 3,
      after: [1],
      results: ['readBooking'],
      ...types('read-booking'),
      messages: {
        uses: "Check's own code reads a booking, asks for ok, and uses the name as text and the seats as a number. It also writes a Booking by hand. The compiler refuses one of these. The output says which use."
      },
      cases: [
        call(
          'readBooking',
          ['{ "seats": 4, "name": "Ivo Brandt" }'],
          good({ name: 'Ivo Brandt', seats: 4 }),
          'Nothing is wrong with this text, so it should give a good result with the booking in it.'
        ),
        call(
          'readBooking',
          ['{ "name": "Mara Quill", "seats": 1 }'],
          good({ name: 'Mara Quill', seats: 1 }),
          'One seat is enough for a booking, so this should be a good result.'
        ),
        call(
          'readBooking',
          ['name: Ivo Brandt'],
          bad('not JSON'),
          'JSON.parse throws on this text. readBooking should catch that and give back a bad result, with the reason from the table.'
        ),
        call(
          'readBooking',
          ['null'],
          bad('no name'),
          'null is right JSON, so JSON.parse gives back null. There is no name in null. Compare the reason with the table.'
        ),
        call(
          'readBooking',
          ['{ "name": 42, "seats": 0 }'],
          bad('no name'),
          'Two things are wrong here. The name is there but it is not text, and that line comes first in the table.'
        ),
        call('readBooking', ['{ "name": "Ivo Brandt" }'], bad('bad seats'), seats),
        call('readBooking', ['{ "name": "Ivo Brandt", "seats": "4" }'], bad('bad seats'), seats),
        call('readBooking', ['{ "name": "Ivo Brandt", "seats": 2.5 }'], bad('bad seats'), seats),
        call('readBooking', ['{ "name": "Ivo Brandt", "seats": 0 }'], bad('bad seats'), seats)
      ]
    })
    // The demo lines hold a text that is not JSON as well, so without a catch the file stops before
    // Check calls anything, and the error is about that text and not about the case beside it.
    return details.map((d) =>
      /SyntaxError: .*JSON/.test(d.output)
        ? {
            ...d,
            message:
              'JSON.parse throws on a text that is not JSON, and nothing in readBooking deals with that, so the program stops. The caller should get a bad result instead.',
            output: d.output.split('\n').pop()
          }
        : d
    )
  },

  async 'telescope-state'(t) {
    const parked = { kind: 'parked' }
    const turning = (object) => ({ kind: 'turning', object })
    const watching = (object) => ({ kind: 'watching', object })
    const aim = (object) => ({ kind: 'aim', object })
    const arrive = { kind: 'arrive' }
    const park = { kind: 'park' }
    const same =
      'This event makes no sense in this state, so the state should come back as it was. Compare it with the table.'
    const details = await judge(t, {
      file: FILE,
      task: 4,
      results: ['next'],
      ...types('telescope-state'),
      messages: {
        uses: "Check's own code writes each state and each event by hand, hands them to next, and uses what comes back as a TelescopeState. The compiler refuses one of these. Compare the kinds and their properties with the task. The output says which use.",
        misuse:
          "Check's own code writes a state or an event that cannot exist, or reads an object that may not be there, and the compiler lets it through. Each kind should have only what belongs to it. The output says which use."
      },
      cases: [
        call('next', [parked, aim('Mars')], turning('Mars'), 'Aiming a parked telescope should set it turning to the object of the event.'),
        call('next', [watching('Mars'), aim('Vega')], turning('Vega'), 'A telescope that watches one thing and is aimed at another has to turn first, to the new object.'),
        call('next', [turning('Mars'), aim('Vega')], turning('Vega'), 'Somebody changed their mind while the telescope was still turning. The new object is the one that counts.'),
        call('next', [watching('Vega'), aim('Vega')], watching('Vega'), 'The telescope is already watching this object, so there is nothing to turn to. Compare it with the table.'),
        call('next', [turning('Vega'), arrive], watching('Vega'), 'A turning telescope that arrives should be watching what it was turning to.'),
        call('next', [parked, arrive], parked, same),
        call('next', [watching('Mars'), arrive], watching('Mars'), same),
        call('next', [turning('Mars'), park], parked, 'Park should end in the parked state from anywhere, and a parked telescope has no object.')
      ]
    })
    return details.every((d) => d.passed) ? [...details, await forgottenEvent(t, FILE)] : details
  }
}
