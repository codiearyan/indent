import { judge } from '../../grading.mjs'
import { quiet } from './quiet.mjs'

const FILE = 'src/later.ts'

const types = (task) => ({
  runner: 'grader/run.mjs',
  uses: `grader/types/${task}.uses.ts`,
  misuse: `grader/types/${task}.misuse.ts`
})

const run = (fn) => (how, name, setup, expected, hint) => ({
  name,
  call: fn,
  run: how,
  setup,
  expected,
  hint
})

export const checks = {
  sleep(t) {
    const on = run('sleep')
    return judge(quiet(t, FILE), {
      file: FILE,
      task: 1,
      results: ['sleep'],
      ...types('sleep'),
      messages: {
        uses: "Check's own code awaits sleep, and the compiler refuses it. The promise should say that it brings nothing at all. The output says which use."
      },
      cases: [
        on(
          'sleepsFirst',
          'sleep waits',
          'sleep(60), looked at after 20 ms',
          'still waiting',
          'The promise was fulfilled before the time was over. Look at what you hand to the timer: is it something to run later, or something that has run already?'
        ),
        on(
          'sleepsEnough',
          'sleep comes to an end',
          'sleep(40), looked at much later',
          'over',
          'The promise was still not fulfilled long after the time was over. Follow what happens when the timer goes off, and remember that ms is in milliseconds.'
        ),
        on(
          'sleepsInOrder',
          'sleep waits as long as the call says',
          'sleep(90), sleep(30) and sleep(60) started together, in the order they were over',
          [30, 60, 90],
          'Three waits started together were not over in the right order, the shortest first. If a case above fails too, start there. If not, look at where the length of the wait comes from.'
        )
      ]
    })
  },

  'with-timeout'(t) {
    const on = run('withTimeout')
    return judge(quiet(t, FILE), {
      file: FILE,
      task: 2,
      after: [1],
      results: ['withTimeout'],
      ...types('with-timeout'),
      messages: {
        uses: "Check's own code puts a time limit on a promise of text and on a promise of an object, and uses what comes back as text and as that object. The compiler refuses one of them. withTimeout should promise the same kind of value it was given. The output says which use.",
        misuse:
          "Check's own code uses withTimeout the wrong way, and the compiler lets it through. What the promise brings should be known exactly, from the promise that went in. The output says which use."
      },
      cases: [
        on(
          'inTime',
          'withTimeout brings what the work brings',
          "Work that brings 'Ring Nebula' after 10 ms, with a limit of 60 ms",
          { brings: 'Ring Nebula' },
          'This work was done well within its limit, so withTimeout should bring what the work brought, and nothing else should fail afterwards.'
        ),
        on(
          'bringsNothing',
          'withTimeout brings undefined when the work does',
          'Work that brings undefined after 10 ms, with a limit of 60 ms',
          { brings: 'undefined' },
          'This work was done in time, and all it brought is undefined. That is no reason to call it late. How does your code know which of the two was first?'
        ),
        on(
          'tooSlow',
          'withTimeout gives up on work that is never done',
          'Work that is never done, with a limit of 25 ms',
          { failsWithError: 'Too late: 25 ms' },
          'This work is never done. When the limit is over, the promise should fail with an Error, with the text the task gives and the limit of this call in it. A promise that brings a text has not failed.'
        ),
        on(
          'failsInTime',
          "withTimeout passes on the work's own failure",
          "Work that fails with Error('Shutter stuck') after 10 ms, with a limit of 60 ms",
          { failsWithError: 'Shutter stuck' },
          'This work failed before the limit was over. Whoever waits should get the failure of the work itself, and your code should be listening to the work from the start.'
        ),
        on(
          'failsTooLate',
          'withTimeout deals with work that fails after the limit',
          "Work that fails with Error('Shutter stuck') after 60 ms, with a limit of 15 ms",
          { failsWithError: 'Too late: 15 ms' },
          'The limit was over first, and the work failed later. The time limit is the failure that counts, and the later one should not be left with nobody listening: Node stops a program for that. If the case about work that is never done fails too, start there.'
        )
      ]
    })
  },

  retry(t) {
    const on = run('retry')
    return judge(quiet(t, FILE), {
      file: FILE,
      task: 3,
      results: ['retry'],
      ...types('retry'),
      messages: {
        uses: "Check's own code retries work that brings text and work that brings an object, and uses what comes back as text and as that object. The compiler refuses one of them. retry should promise the same kind of value the work brings. The output says which use.",
        misuse:
          "Check's own code uses retry the wrong way, and the compiler lets it through. retry needs something it can start again and again, and what it brings is known from that. The output says which use."
      },
      cases: [
        on(
          'firstLook',
          'retry stops at the first success',
          'Work that succeeds at once, with 4 tries. looks counts how often it was called',
          { brings: 'Saturn on look 1', looks: 1 },
          'The first try succeeded, so retry should bring its value and not call the work again.'
        ),
        on(
          'zero',
          'retry takes 0 for an answer',
          'Work that brings 0 at once, with 3 tries. looks counts how often it was called',
          { brings: 0, looks: 1 },
          'This try succeeded, and what it brought is 0. A try has failed when the work failed, not when its value looks like nothing.'
        ),
        on(
          'lastLook',
          'retry uses every try it has',
          'Work that fails twice and then succeeds, with 3 tries. looks counts how often it was called',
          { brings: 'Saturn on look 3', looks: 3 },
          'The last try allowed is the one that succeeds here. If the work was called too few times, count the tries. If it was called only once, its failure came out of retry instead of landing in your catch: who waits for the work, and where?'
        ),
        on(
          'noLook',
          'retry fails when every try fails',
          "Work that always fails, with 2 tries: Error('Clouds on look 1'), then Error('Clouds on look 2')",
          { failsWithError: 'Clouds on look 2', looks: 2 },
          'Every try failed. The caller should find out, from the failure of the last try, and there should be no more tries than the call allows.'
        ),
        on(
          'plainText',
          'retry passes on whatever was thrown',
          "Work that throws the text 'Fog' instead of an Error, with 1 try",
          { failsWithText: 'Fog', looks: 1 },
          'Not everything that is thrown is an Error. This work threw a plain text, and retry should fail with exactly what was thrown, not with something made from it. One try also means one look.'
        )
      ]
    })
  },

  'settle-all'(t) {
    const on = run('settleAll')
    return judge(quiet(t, FILE), {
      file: FILE,
      task: 4,
      results: ['settleAll'],
      ...types('settle-all'),
      messages: {
        uses: "Check's own code makes a Settled, and goes through what settleAll brings, asking each one for its state first. The compiler refuses one of these. Compare the names and the two shapes with the task. The output says which use.",
        misuse:
          "Check's own code makes or reads a Settled the wrong way, and the compiler lets it through. There are two shapes, told apart by state, and each has only what belongs to it. The output says which use."
      },
      cases: [
        on(
          'allDone',
          'settleAll keeps the order of the list',
          "A promise that brings 'Venus' after 30 ms, and one that brings 'Pluto' after 5 ms",
          {
            brings: [
              { state: 'done', value: 'Venus' },
              { state: 'done', value: 'Pluto' }
            ]
          },
          'Both promises were fulfilled, so there should be two done results, in the order of the list and not in the order they finished.'
        ),
        on(
          'oneFails',
          'settleAll goes on when one fails',
          "A promise that brings 12, one that fails with Error('Shutter stuck'), and one that brings 0",
          {
            brings: [
              { state: 'done', value: 12 },
              { state: 'failed', reason: 'Shutter stuck' },
              { state: 'done', value: 0 }
            ]
          },
          'One of three failed. Its place in the list should hold a failed result with the message of its error as the reason, and the other two should still be there.'
        ),
        on(
          'failsWithText',
          'settleAll gives a reason for a failure that is not an Error',
          "A promise that fails with the text 'Battery flat' instead of an Error",
          { brings: [{ state: 'failed', reason: 'Battery flat' }] },
          'This promise failed with a plain text, which has no message. The reason should then be the text itself. If there is no reason at all, ask what the error is before you read from it.'
        ),
        on(
          'failsEarly',
          'settleAll listens to all of them from the start',
          "A promise that brings 'Venus' after 40 ms, and one that fails with Error('Fog') after 5 ms",
          {
            brings: [
              { state: 'done', value: 'Venus' },
              { state: 'failed', reason: 'Fog' }
            ]
          },
          'The second promise failed while the first was still busy. If the output says that nobody listened to it, your code was still waiting for the first one at that moment, and Node stops a program for that.'
        ),
        on(
          'nothing',
          'settleAll([]) brings an empty list',
          'settleAll([])',
          { brings: [] },
          'With no promises to wait for, settleAll should bring an empty list.'
        )
      ]
    })
  }
}
