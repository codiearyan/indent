import { judge } from '../../grading.mjs'
import { tags } from './run.mjs'

const FILE = 'src/tags.ts'
const big = tags.map((tag) => `${tag}n`)

export const checks = {
  'every-digit'(t) {
    return judge(t, {
      file: FILE,
      silencers: ['any', 'as', '!'],
      types: 'grader/tags.types.ts',
      messages: {
        uses: 'Check uses what readTags gives back as whole numbers of any length, and the compiler refuses. Look at the result type: which of the two number types keeps every digit?',
        misuse:
          'Check takes the tags for ordinary numbers, and the compiler allows it. Look at the result type: an ordinary number has no room for eighteen digits.'
      },
      cases: [
        {
          name: 'Tags that differ in the last digit',
          fn: 'readTags',
          args: ['700100200300400501\n700100200300400502'],
          expected: big.slice(0, 2),
          hint: 'Compare the last digits that went in with the last digits that came out. At some point on the way the line was turned into a number that cannot hold it.'
        },
        {
          name: 'A tag of seventeen digits',
          fn: 'readTags',
          args: ['70010020030040059'],
          expected: [big[2]],
          hint: 'The oldest tags are one digit shorter, and still too long for an ordinary number.'
        },
        {
          name: 'Empty lines are no tags',
          fn: 'readTags',
          args: ['\n700100200300400501\n\n'],
          expected: [big[0]],
          hint: 'There is one tag in this scan and a few empty lines around it. The starter left those out.'
        }
      ]
    })
  },

  'count-and-next'(t) {
    return judge(t, {
      file: FILE,
      own: [FILE],
      silencers: ['any'],
      types: 'grader/count.types.ts',
      messages: {
        uses: 'Check gives these functions tags like the ones readTags should give, and the compiler refuses. The output shows where. Look at what each function takes, and at what it gives back.',
        misuse:
          'Check gives one of these functions ordinary numbers, and the compiler allows it. The output shows which. A tag that has been an ordinary number has already lost its last digits.'
      },
      cases: [
        {
          name: 'Counts costumes that differ in the last digit',
          fn: 'countCostumes',
          args: [[big[0], big[1], big[0]]],
          expected: 2,
          hint: 'Two of these three tags are the same costume, scanned twice. The other one is a different costume.'
        },
        {
          name: 'Counts an empty rail',
          fn: 'countCostumes',
          args: [[]],
          expected: 0,
          hint: 'There is nothing on this rail.'
        },
        {
          name: 'The next tag after the highest',
          fn: 'nextTag',
          args: [[big[0], big[1], '700100200300400487n']],
          expected: '700100200300400503n',
          hint: 'Find the highest of these tags yourself, and add one. Watch the last digits: a tag that passes through an ordinary number loses them.'
        },
        {
          name: 'The next tag with an old, shorter one in the list',
          fn: 'nextTag',
          args: [['700100200300400501n', '99100200300400500n']],
          expected: '700100200300400502n',
          hint: 'The tag that starts with 99 is an old one, a digit shorter, so it is the smaller number. Compared as text it would come out as the higher.'
        },
        {
          name: 'The next tag after one',
          fn: 'nextTag',
          args: [['700100200300400999n']],
          expected: '700100200300401000n',
          hint: 'With one tag on the rail, that tag is the highest.'
        }
      ]
    })
  },

  'through-the-night'(t) {
    const file = 'src/saved.ts'
    return judge(t, {
      file,
      own: [file],
      silencers: ['any'],
      types: 'grader/saved.types.ts',
      messages: {
        uses: 'Check saves a list of tags and loads it, and the compiler refuses. The output shows where. Look at what goes into each function and what comes out.',
        misuse:
          'Check uses ordinary numbers where tags belong, and the compiler allows it. The output shows where.'
      },
      cases: [
        {
          name: 'The saved text is JSON, with every tag as text',
          run: 'saved',
          shown: 'JSON.parse(saveTags(three tags))',
          expected: tags.map(String),
          hint: 'Check reads your text the way any other program would, with JSON.parse. It should find a list, and in it the digits of every tag as text.'
        },
        {
          name: 'Loading gives tags back',
          run: 'loaded',
          shown: 'loadTags(a file with three tags)',
          expected: big,
          hint: 'The compiler cannot see what is inside a file, so it believes whatever you say about JSON.parse. Look at what really comes out of it, and turn that into tags.'
        },
        {
          name: 'What is saved comes back the same',
          run: 'roundTrip',
          shown: 'loadTags(saveTags(three tags))',
          expected: big,
          hint: 'Save three tags and load them again, and look for the place where they change.'
        },
        {
          name: 'An empty rail comes back empty',
          run: 'nothing',
          shown: 'loadTags(saveTags([]))',
          expected: [],
          hint: 'No tags went in, so none should come out.'
        }
      ]
    })
  }
}
