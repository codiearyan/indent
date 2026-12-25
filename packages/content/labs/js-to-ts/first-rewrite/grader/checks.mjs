import { call, judge } from '../../grading.mjs'

const FILE = 'src/text.ts'

const types = (task) => ({
  uses: `grader/types/${task}.uses.ts`,
  misuse: `grader/types/${task}.misuse.ts`
})

export const checks = {
  'minutes-text'(t) {
    const whole =
      'This night takes a whole number of hours, so there are no minutes to show. Follow it through formatMinutes line by line: which return does it reach?'
    return judge(t, {
      file: FILE,
      task: 1,
      results: ['formatMinutes'],
      ...types('minutes-text'),
      cases: [
        call(
          'formatMinutes',
          [200],
          '3 h 20 min',
          'A night with hours and minutes should show both, each with a space before its unit and one space between the two parts.'
        ),
        call(
          'formatMinutes',
          [59],
          '59 min',
          'A night shorter than an hour should show its minutes and nothing about hours.'
        ),
        call('formatMinutes', [60], '1 h', whole),
        call('formatMinutes', [300], '5 h', whole)
      ]
    })
  },

  slug(t) {
    return judge(t, {
      file: FILE,
      task: 2,
      results: ['slugify'],
      ...types('slug'),
      cases: [
        call(
          'slugify',
          ['Jupiter At Midnight'],
          'jupiter-at-midnight',
          'Every letter should be small, and every space between two words should have become a hyphen.'
        ),
        call(
          'slugify',
          ["Nerys's 100 stars!"],
          'neryss-100-stars',
          'Letters and digits stay. Any other sign goes without leaving anything behind.'
        ),
        call(
          'slugify',
          ['Moon + Mars'],
          'moon-mars',
          'When a sign between two words goes, the spaces on both sides of it are left. Two words still have only one hyphen between them.'
        ),
        call(
          'slugify',
          ['  Late show '],
          'late-show',
          'This title has spaces at its ends. A web address should not start or end with a hyphen.'
        )
      ]
    })
  },

  clamp(t) {
    return judge(t, {
      file: FILE,
      task: 3,
      results: ['clamp'],
      ...types('clamp'),
      cases: [
        call(
          'clamp',
          [7, 15, 70],
          15,
          'This value lies below the lowest allowed one. Look at which end clamp gives back.'
        ),
        call(
          'clamp',
          [71, 15, 70],
          70,
          'This value lies above the highest allowed one. Look at which end clamp gives back.'
        ),
        call('clamp', [33, 15, 70], 33, 'A value between the two ends should come back as it is.'),
        call(
          'clamp',
          [61.75, 15, 70],
          61.75,
          'Part of a degree went missing. Look for the step that turns the value into a whole number, and ask what it is still there for.'
        )
      ]
    })
  },

  'clear-sky'(t) {
    const cloud = 'Too much cloud for this wind should be a no. A text such as a reason is not a no.'
    const edge = (what) =>
      `Look at how isClearEnough treats ${what}, and compare it with the rules in the task.`
    return judge(t, {
      file: FILE,
      task: 4,
      results: ['isClearEnough'],
      ...types('clear-sky'),
      messages: {
        uses: 'Check keeps the answer in a value that can only be true or false, and the compiler refuses that. The result type of isClearEnough allows something else too, so a caller cannot rely on a plain yes or no.'
      },
      cases: [
        call(
          'isClearEnough',
          [10, 5],
          true,
          'A nearly clear sky with little wind should be a yes.'
        ),
        call('isClearEnough', [75, 20], false, cloud),
        call('isClearEnough', [30, 14], true, edge('cloud right on the limit for little wind')),
        call('isClearEnough', [31, 14], false, edge('cloud just over the limit for little wind')),
        call('isClearEnough', [50, 15], true, edge('cloud and wind that are both right on a limit')),
        call('isClearEnough', [0, 45], true, edge('the strongest wind that is still allowed')),
        call('isClearEnough', [0, 46], false, edge('a clear sky with too much wind'))
      ]
    })
  }
}
