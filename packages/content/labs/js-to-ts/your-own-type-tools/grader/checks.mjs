import { judgeTool } from './type-tool.mjs'

/** What to look at when a type is not exactly the one the task describes. */
const uses = (tool, look) =>
  `Check gives ${tool} types of its own and compares what comes out, property by property. One of them is not the type the task describes. In the output, what follows 'your type gives' is what yours made of it. ${look}`

const misuse = (tool, look) =>
  `Check's own code uses ${tool} the wrong way, and the compiler lets it through. ${look} The output says which use.`

export const checks = {
  'optional-all'(t) {
    return judgeTool(t, 'optional-all', {
      task: 1,
      tools: ['OptionalAll'],
      builtIn: ['Partial'],
      messages: {
        uses: uses(
          'OptionalAll',
          'Look at which properties are there, whether each may be left out, and whether each kept its own type.'
        ),
        misuse: misuse(
          'OptionalAll',
          'Optional means a property may be left out. Its name and its type still have to be right.'
        )
      }
    })
  },

  'only-fields'(t) {
    return judgeTool(t, 'only-fields', {
      task: 2,
      tools: ['OnlyFields'],
      builtIn: ['Pick', 'Omit'],
      messages: {
        uses: uses(
          'OnlyFields',
          'Look at which properties are there: only those that were asked for, each with the type it had.'
        ),
        misuse: misuse(
          'OnlyFields',
          'Only names of properties of T may be asked for, and only those that were asked for may be in the result.'
        )
      }
    })
  },

  'result-of'(t) {
    return judgeTool(t, 'result-of', {
      task: 3,
      tools: ['ResultOf'],
      builtIn: ['ReturnType'],
      messages: {
        uses: uses(
          'ResultOf',
          'If it says never for a function, the question your type asks got a no: look at what it says about the parameters. Anything that is not a function should give never.'
        ),
        misuse: misuse('ResultOf', 'What comes out should be the type of the result, and nothing wider.')
      }
    })
  },

  unwrap(t) {
    return judgeTool(t, 'unwrap', {
      task: 4,
      after: [3],
      tools: ['Unwrap'],
      builtIn: ['Awaited'],
      messages: {
        uses: uses(
          'Unwrap',
          'If there is still a promise in it, think about what your type does with what it found inside the first one. What was no promise to begin with stays as it is.'
        ),
        misuse: misuse('Unwrap', 'What comes out should be the value inside the promise, and nothing wider.')
      }
    })
  },

  'event-names'(t) {
    return judgeTool(t, 'event-names', {
      task: 5,
      tools: ['OnName', 'Handlers'],
      messages: {
        uses: uses(
          'OnName or Handlers',
          'Look at the names first, capital letter included, and then at the data each function takes.'
        ),
        misuse: misuse(
          'Handlers',
          'Every event needs its function, under its new name, and each function takes the data of its own event.'
        )
      }
    })
  }
}
