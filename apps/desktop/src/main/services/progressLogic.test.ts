import { describe, expect, it } from 'vitest'
import type { CheckResult, ProgressState, TaskDef } from '../../shared/types'
import { localDate } from '../../shared/rules'
import {
  dropOldToolErrors,
  dropReplacedTasks,
  emptyProgress,
  readProgressFile,
  recordCheck,
  setLanguage,
  setTip,
  summarize,
  touch
} from './progressLogic'

const now = new Date('2026-11-19T10:00:00')
const later = new Date('2026-11-19T11:00:00')
const today = localDate(now)

const task = (id: string, points: number): TaskDef => ({
  id,
  title: id,
  file: `src/${id}.ts`,
  description: '',
  nextSteps: [],
  hints: [],
  points
})
const tasks = [task('t1', 10), task('t2', 21)]

const result = (taskId: string, passed: boolean, error?: string): CheckResult => ({
  taskId,
  passed,
  details: [],
  durationMs: 5,
  at: now.toISOString(),
  ...(error ? { error } : {})
})

describe('progress rules', () => {
  it('touch creates an entry and updates lastOpened', () => {
    const state = emptyProgress()
    touch(state, 'lab', 'c1', now)
    expect(state.chapters['lab/c1']).toMatchObject({
      nonGreenChecks: 0,
      startedAt: now.toISOString(),
      lastOpenedAt: now.toISOString()
    })
    touch(state, 'lab', 'c1', later)
    expect(state.chapters['lab/c1'].startedAt).toBe(now.toISOString())
    expect(state.chapters['lab/c1'].lastOpenedAt).toBe(later.toISOString())
    expect(state.lastOpened).toEqual({ labId: 'lab', chapterId: 'c1' })
  })

  it('awards full points once, counts non-green runs and completes the chapter', () => {
    const state = emptyProgress()
    recordCheck(state, 'lab', 'c1', tasks, [result('t1', true), result('t2', false)], now)
    expect(state.totalPoints).toBe(10)
    expect(state.chapters['lab/c1'].nonGreenChecks).toBe(1)
    expect(state.chapters['lab/c1'].completedAt).toBeUndefined()

    recordCheck(state, 'lab', 'c1', tasks, [result('t1', true), result('t2', true)], later)
    const chapter = state.chapters['lab/c1']
    expect(state.totalPoints).toBe(31)
    expect(chapter.nonGreenChecks).toBe(1)
    expect(chapter.tasks.t1.passedAt).toBe(now.toISOString())
    expect(chapter.tasks.t2).toMatchObject({ passed: true, pointsEarned: 21 })
    expect(chapter.tasks.t2.lastResult?.passed).toBe(true)
    expect(chapter.completedAt).toBe(later.toISOString())
    expect(state.activity[today]).toEqual({ points: 31, checks: 2, tasksPassed: 2 })
  })

  it('keeps a passed task passed when a later run fails', () => {
    const state = emptyProgress()
    recordCheck(state, 'lab', 'c1', tasks, [result('t1', true)], now)
    recordCheck(state, 'lab', 'c1', tasks, [result('t1', false)], now)
    expect(state.chapters['lab/c1'].tasks.t1.passed).toBe(true)
    expect(state.chapters['lab/c1'].tasks.t1.lastResult?.passed).toBe(false)
    expect(state.totalPoints).toBe(10)
  })

  it('counts failed checks per task and which named checks failed', () => {
    const state = emptyProgress()
    const failing = (names: string[]): CheckResult => ({
      ...result('t1', false),
      details: [
        ...names.map((name) => ({ name, passed: false })),
        { name: 'exports', passed: true }
      ]
    })
    recordCheck(state, 'lab', 'c1', tasks, [failing(['empty list', 'one item'])], now)
    recordCheck(state, 'lab', 'c1', tasks, [failing(['empty list'])], later)
    recordCheck(state, 'lab', 'c1', tasks, [result('t1', false, 'timed out')], later)
    const t1 = state.chapters['lab/c1'].tasks.t1
    expect(t1.failedChecks).toBe(2)
    expect(t1.failedNames).toEqual({ 'empty list': 2, 'one item': 1 })
    setTip(state, 'lab', 'c1', 't1', 'Look at the empty list first.', later)
    expect(state.chapters['lab/c1'].tasks.t1.tip).toBe('Look at the empty list first.')
  })

  it('does not count a run that could not execute toward hints', () => {
    const state = emptyProgress()
    recordCheck(state, 'lab', 'c1', tasks, [result('t1', false, 'timed out')], now)
    expect(state.chapters['lab/c1'].nonGreenChecks).toBe(0)
    expect(state.activity[today].checks).toBe(1)
  })

  it('keeps working on progress saved with the old mode fields', () => {
    const saved = {
      chapters: {
        'lab/c1': {
          mode: 'easy',
          nonGreenChecks: 2,
          tasks: { t1: { passed: false, pointsEarned: 0, solutionOpened: true } },
          startedAt: now.toISOString(),
          lastOpenedAt: now.toISOString()
        }
      },
      activity: {},
      totalPoints: 4
    }
    const state = JSON.parse(JSON.stringify(saved)) as ProgressState
    touch(state, 'lab', 'c1', later)
    recordCheck(state, 'lab', 'c1', tasks, [result('t1', true), result('t2', true)], later)
    expect(state.chapters['lab/c1'].tasks.t1).toMatchObject({ passed: true, pointsEarned: 10 })
    expect(state.totalPoints).toBe(35)
    expect(state.chapters['lab/c1'].completedAt).toBe(later.toISOString())
  })

  it('ignores results for tasks the chapter does not have', () => {
    const state = emptyProgress()
    recordCheck(state, 'lab', 'c1', tasks, [result('ghost', true)], now)
    expect(state.chapters['lab/c1'].tasks).toEqual({})
    expect(state.totalPoints).toBe(0)
  })
})

describe('setLanguage', () => {
  it('keeps one language for each repo and the last one picked, through a backup', () => {
    const state = emptyProgress()
    setLanguage(state, 'one', 'typescript')
    setLanguage(state, 'two', 'javascript')
    expect(state.languages).toEqual({ one: 'typescript', two: 'javascript' })
    expect(state.lastLanguage).toBe('javascript')
    expect(readProgressFile(JSON.stringify(state)).languages).toEqual(state.languages)
  })

  it('refuses anything else, from the window or from a file', () => {
    const state = emptyProgress()
    expect(() => setLanguage(state, 'one', '../up' as 'typescript')).toThrow()
    const file = JSON.stringify({ ...state, languages: { one: '../up' } })
    expect(() => readProgressFile(file)).toThrow()
  })
})

describe('dropReplacedTasks', () => {
  const finished = (): ReturnType<typeof emptyProgress> => {
    const state = emptyProgress()
    recordCheck(state, 'lab', 'c1', tasks, [result('t1', true), result('t2', false)], now)
    recordCheck(state, 'lab', 'c1', tasks, [result('t2', true)], now)
    return state
  }

  it('opens a finished issue again when its tasks were replaced, and keeps the points', () => {
    const state = finished()
    const chapter = state.chapters['lab/c1']
    dropReplacedTasks(chapter, ['t1', 'new'])
    expect(Object.keys(chapter.tasks)).toEqual(['t1'])
    expect(chapter.completedAt).toBeUndefined()
    expect(chapter).toMatchObject({ checks: 2, nonGreenChecks: 0 })
    expect(state.totalPoints).toBe(31)

    recordCheck(state, 'lab', 'c1', [tasks[0], task('new', 5)], [result('new', true)], later)
    expect(chapter.completedAt).toBe(later.toISOString())
    expect(state.totalPoints).toBe(36)
  })

  it('leaves a finished issue finished when nothing was replaced or a task was only added', () => {
    for (const ids of [
      ['t1', 't2'],
      ['t1', 't2', 'added']
    ]) {
      const state = finished()
      dropReplacedTasks(state.chapters['lab/c1'], ids)
      expect(state).toEqual(finished())
    }
  })

  it('leaves it finished when the tasks that remain are all passed', () => {
    const { chapters } = finished()
    dropReplacedTasks(chapters['lab/c1'], ['t1'])
    expect(chapters['lab/c1'].completedAt).toBe(now.toISOString())
  })
})

describe('dropOldToolErrors', () => {
  it('forgets the tool errors 0.1.0 saved on every task and keeps other results', () => {
    const state = emptyProgress()
    const all = [...tasks, task('t3', 5)]
    recordCheck(state, 'lab', 'c1', all, [result('t1', true)], now)
    recordCheck(
      state,
      'lab',
      'c1',
      all,
      [
        result('t2', false, 'Node.js was not found. Open Settings, then Tools, to download it.'),
        result('t3', false, 'The checker stopped with an error.')
      ],
      later
    )
    dropOldToolErrors(state)
    const saved = state.chapters['lab/c1'].tasks
    expect(saved.t1.lastResult?.passed).toBe(true)
    expect(saved.t2.lastResult).toBeUndefined()
    expect(saved.t3.lastResult?.error).toBe('The checker stopped with an error.')
    expect(state.totalPoints).toBe(10)
  })
})

describe('progress file', () => {
  const saved = (): ProgressState => {
    const state = emptyProgress()
    touch(state, 'lab', 'c1', now)
    recordCheck(state, 'lab', 'c1', tasks, [result('t1', true), result('t2', false)], now)
    return state
  }
  const notAFile = 'That is not an Indent progress file.'

  it('reads back what the app saved', () => {
    const state = saved()
    expect(readProgressFile(JSON.stringify(state))).toEqual(state)
  })

  it('reads a file with no progress in it yet', () => {
    expect(readProgressFile(JSON.stringify(emptyProgress()))).toEqual(emptyProgress())
  })

  it('refuses text that is not JSON', () => {
    expect(() => readProgressFile('level 4')).toThrow(notAFile)
  })

  it.each([
    ['another JSON file', { name: 'indent', version: '1.0.0' }],
    ['a list', []],
    ['nothing', null],
    ['points that are not a number', { ...saved(), totalPoints: '90' }],
    ['negative points', { ...saved(), totalPoints: -5 }],
    ['an issue with no tasks', { ...saved(), chapters: { 'lab/c1': { nonGreenChecks: 0 } } }],
    [
      'a task with no result',
      {
        ...saved(),
        chapters: {
          'lab/c1': { ...saved().chapters['lab/c1'], tasks: { t1: { pointsEarned: 10 } } }
        }
      }
    ],
    ['a day that is not counts', { ...saved(), activity: { [today]: { points: 'many' } } }],
    ['a last opened issue with no ids', { ...saved(), lastOpened: { labId: 7 } }]
  ])('refuses %s', (_name, data) => {
    expect(() => readProgressFile(JSON.stringify(data))).toThrow(notAFile)
  })

  it('keeps a task and drops its last result when the result is damaged', () => {
    const state = saved()
    const damaged = structuredClone(state) as unknown as {
      chapters: Record<string, { tasks: Record<string, { lastResult: unknown }> }>
    }
    damaged.chapters['lab/c1'].tasks.t1.lastResult = { details: 'all green' }

    const task = readProgressFile(JSON.stringify(damaged)).chapters['lab/c1'].tasks.t1

    expect(task.passed).toBe(true)
    expect(task.lastResult).toBeUndefined()
  })

  it('sums up points and passed tasks', () => {
    expect(summarize(saved())).toEqual({ totalPoints: 10, tasksPassed: 1 })
  })
})
