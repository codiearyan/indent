import { judge } from '../../grading.mjs'

const FILE = 'src/offers.ts'

/** A case that hands `fn` to the `run` export of run.mjs, which uses it as `setup` shows. */
const used = (fn, run, setup, expected, hint) => ({
  name: `${setup} gives the right answer`,
  call: fn,
  run,
  setup,
  expected,
  hint
})

const task = (t, number, id, spec) =>
  judge(t, {
    file: FILE,
    task: number,
    runner: 'grader/run.mjs',
    uses: `grader/types/${id}.uses.ts`,
    misuse: `grader/types/${id}.misuse.ts`,
    ...spec
  })

export const checks = {
  'label-all'(t) {
    return task(t, 1, 'label-all', {
      results: ['labelAll'],
      messages: {
        uses: 'Check hands labelAll two honest label styles, and the compiler refuses one of them. The output shows which. A style is a function that gets one blend and gives back the text for its tin.',
        misuse:
          'Check hands labelAll something that cannot make labels, and the compiler lets it through. The output shows what. Look at what your types say goes into a style, and what comes out of it.'
      },
      cases: [
        used(
          'labelAll',
          'samples',
          "labelAll(['Smoky Lapsang', 'Morning Keemun', 'Ember Oolong'], (blend) => `${blend}, sample`)",
          ['Smoky Lapsang, sample', 'Morning Keemun, sample', 'Ember Oolong, sample'],
          'labelAll should give back a list with one text for each blend, in the same order, and each text should be what the style made of that blend.'
        ),
        used(
          'labelAll',
          'noBlends',
          'labelAll([], (blend) => blend)',
          [],
          'With no blends there is nothing to label, and the answer is still a list.'
        )
      ]
    })
  },

  'price-rule'(t) {
    return task(t, 2, 'price-rule', {
      results: ['applyRules'],
      named: [['applyRules', 'PriceRule']],
      messages: {
        uses: 'Check makes a rule with PriceRule and hands applyRules a list of rules, and the compiler refuses one of those lines. The output shows which. A PriceRule gets a price in pence and gives back a price in pence.',
        misuse:
          'Check uses something that is not a rule, or not a list of rules, and the compiler lets it through. The output shows what. Look at what PriceRule says goes in and comes out, and at the type of each parameter of applyRules.'
      },
      cases: [
        used(
          'applyRules',
          'wrapThenDouble',
          'applyRules(900, [(pence) => pence + 150, (pence) => pence * 2, (pence) => pence - 1])',
          2099,
          'Every rule should run, first to last, and each one should get the price the rule before it gave.'
        ),
        used(
          'applyRules',
          'noRules',
          'applyRules(990, [])',
          990,
          'With no rules, nothing changes the price.'
        )
      ]
    })
  },

  'numbered-list'(t) {
    return task(t, 3, 'numbered-list', {
      results: ['numbered'],
      messages: {
        uses: 'Check hands numbered one style that uses only the line and one that does sums with the place, and the compiler refuses one of them. The output shows which. The type of format says which values your code passes every time.',
        misuse:
          'Check hands numbered a style that does not fit, and the compiler lets it through. The output shows which. Look at the values your types say a style gets, and at what it gives back.'
      },
      cases: [
        used(
          'numbered',
          'places',
          "numbered(['Keemun', 'Oolong', 'Keemun'], (line, place) => `${line} (${place})`)",
          ['Keemun (1)', 'Oolong (2)', 'Keemun (3)'],
          'Look at the places the style got. They count from 1, and every line has its own place, even when a blend is on the list twice.'
        ),
        used(
          'numbered',
          'linesOnly',
          "numbered(['Morning Keemun'], (line) => line.toUpperCase())",
          ['MORNING KEEMUN'],
          'numbered should give back exactly what the style made of each line, and add nothing of its own.'
        )
      ]
    })
  },

  'percent-off'(t) {
    const hint =
      'The rule should take the percent off the price it gets, and round what is left to the nearest whole penny.'
    return task(t, 4, 'percent-off', {
      after: [2],
      results: ['percentOff'],
      messages: {
        compiles:
          'The compiler refuses a line of Task 4. The output shows it. If it says something is not callable, or that a number is not a PriceRule, percentOff gives back a price where the task asks for the rule that works it out.',
        uses: 'Check keeps what percentOff gives back and calls it with a price, and the compiler refuses that. The output shows the line. There are two calls: one with the percent, then one with the price.',
        misuse:
          'Check calls percentOff, or the rule it gives back, the wrong way, and the compiler lets it through. The output shows how. Look at the type of the percent and at the result type.'
      },
      cases: [
        used('percentOff', 'tenOff', 'percentOff(10)(2450)', 2205, hint),
        used('percentOff', 'roundedUp', 'percentOff(15)(995)', 846, hint),
        used(
          'percentOff',
          'twoRules',
          'const small = percentOff(5), large = percentOff(50); [small(1000), large(1000), small(2000)]',
          [950, 500, 1900],
          'Check made two rules and used both. Each rule should keep the percent it was made with, whatever other rules are made later.'
        )
      ]
    })
  },

  'best-price'(t) {
    return task(t, 5, 'best-price', {
      after: [2, 4],
      results: ['bestPrice'],
      messages: {
        uses: 'Check gives bestPrice a price and a list of rules, and the compiler refuses it. The output shows the line. The rules are the same kind as in Task 2.',
        misuse:
          'Check gives bestPrice something that is not a list of price rules, and the compiler lets it through. The output shows what. Look at the type of each parameter.'
      },
      cases: [
        used(
          'bestPrice',
          'oneRule',
          'bestPrice(800, [(pence) => pence - 80])',
          720,
          'With one rule that makes the tin cheaper, the best price is the one that rule gives.'
        ),
        used(
          'bestPrice',
          'threeRules',
          'bestPrice(1300, [(pence) => pence - 100, (pence) => pence * 0.75, (pence) => pence - 200])',
          975,
          'Work out by hand what each rule makes of the full price, each on its own, and compare the lowest with what your function gave.'
        ),
        used(
          'bestPrice',
          'noOffers',
          'bestPrice(640, [])',
          640,
          'There is no rule to try here. Look at what your function starts from.'
        ),
        used(
          'bestPrice',
          'dearer',
          'bestPrice(700, [(pence) => pence + 150, (pence) => pence * 2])',
          700,
          'Both rules make this tin dearer. The customer should not pay for that.'
        )
      ]
    })
  }
}
