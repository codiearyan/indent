import { guard, judge } from '../../grading.mjs'

const FILE = 'src/costumes.ts'
const rack = [
  { id: 'C-70', name: 'Green tights', rail: 5, size: 's' },
  { id: 'C-71', name: 'Paper crown', rail: 1 }
]

export const checks = {
  'admit-it'(t) {
    return judge(t, {
      file: FILE,
      silencers: ['any', 'as'],
      types: 'grader/found.types.ts',
      messages: {
        silencers:
          'These lines tell the compiler what a value is instead of letting it look. This is the promise that broke. Take it out, and let the result type say what find really gives.',
        uses: 'Check asks whether a costume was found and then uses it, and the compiler refuses. The output shows where. The result should be a costume or nothing, and nobody should lose the costume on the way.',
        misuse:
          'Check uses what findCostume gives back without asking whether it is there, and the compiler allows it. Look at the result type: does it say that a costume may not be found?'
      },
      cases: [
        {
          name: 'A costume that is in the list',
          fn: 'findCostume',
          args: [rack, 'C-71'],
          expected: rack[1],
          hint: 'This costume is in the list, so it should come back whole. findCostume did this well before.'
        },
        {
          name: 'A costume that is not',
          fn: 'findCostume',
          args: [rack, 'C-79'],
          expected: { special: 'undefined' },
          hint: 'No costume has this id. What find gives in that case is a fair answer, so there is no need to put something else in its place.'
        }
      ]
    })
  },

  'answer-for-it'(t) {
    const formats = 'Compare it with the examples in the task, commas and spaces included.'
    return judge(t, {
      file: FILE,
      own: [FILE],
      silencers: ['any', 'as', '!'],
      messages: {
        silencers:
          'These lines tell the compiler that a value is there, or what it is, without looking. The next wrong number will stop the printer again. Ask first, then use it.'
      },
      cases: [
        {
          name: 'A label with a size',
          fn: 'labelFor',
          args: [rack, 'C-70'],
          expected: 'C-70 Green tights, size S, rail 5',
          hint: `This costume has everything. ${formats}`
        },
        {
          name: 'A label without a size',
          fn: 'labelFor',
          args: [rack, 'C-71'],
          expected: 'C-71 Paper crown, rail 1',
          hint: `This costume has no size, so its label says nothing about one. ${formats}`
        },
        {
          name: 'A number that is not in the list',
          fn: 'labelFor',
          args: [rack, 'C-79'],
          expected: 'C-79 is not in the list',
          hint: `There is no such costume, and the label should say so. ${formats}`
        },
        {
          name: 'A sheet with a wrong number in it',
          fn: 'printLabels',
          args: [rack, ['C-71', 'C-78', 'C-70']],
          expected: [
            'C-71 Paper crown, rail 1',
            'C-78 is not in the list',
            'C-70 Green tights, size S, rail 5'
          ],
          hint: 'Three numbers went in, so three labels should come out, in the same order. The wrong number in the middle is no reason to lose the one after it.'
        },
        {
          name: 'Moving a costume',
          run: 'moved',
          shown: "moveTo(costumes, 'C-71', 9), then the rail of every costume",
          expected: [true, [5, 9]],
          hint: 'The costume is in the list. It should hang on its new rail afterwards, the other one should stay where it was, and moveTo should say that it worked.'
        },
        {
          name: 'Moving a costume nobody has',
          run: 'notMoved',
          shown: "moveTo(costumes, 'C-79', 9), then the rail of every costume",
          expected: [false, [5, 1]],
          hint: 'There is nothing to move. moveTo should say so, and every costume should stay where it was.'
        }
      ]
    })
  },

  'guard-the-answer'(t) {
    return guard(t, {
      guard: 'src/guard.ts',
      target: FILE,
      wrong: [
        {
          source: 'grader/wrong/believed.ts',
          name: 'Notices when the promise is back',
          message:
            'Check puts the old findCostume back, the one that swears the costume is always there, and your guard says nothing. Write a line that uses the result without asking first, and tell the compiler to expect an error there.'
        },
        {
          source: 'grader/wrong/any-result.ts',
          name: 'Notices when the result is any',
          message:
            'Check makes findCostume give back any, and your guard says nothing. Using the result without asking first would then compile, and your guard should refuse exactly that.'
        },
        {
          source: 'grader/wrong/unknown-result.ts',
          name: 'Notices when the result is no use to anybody',
          message:
            'Check makes findCostume give back a value nobody can do anything with, even after asking whether it is there, and your guard says nothing. Add a line that asks first, and then uses the costume.'
        },
        {
          source: 'grader/wrong/size-required.ts',
          name: 'Notices when every costume must have a size',
          message:
            'Check changes Costume so that every costume has a size, and your guard says nothing. A cape has none. Write a line that uses the size of a found costume as if it were always there, and tell the compiler to expect an error.'
        }
      ]
    })
  }
}
