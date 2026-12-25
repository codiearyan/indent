import { copyFile, readFile, rename } from 'fs/promises'
import { writeWhole, writesDone } from '../atomicFile'
import { chapterKey } from '@shared/rules'
import type { CheckResult, ProgressState, TaskDef } from '@shared/types'
import { handle } from '../ipc'
import { contentDir, dataFile, safeId } from '../paths'
import { milestoneCatalog } from './content'
import { readChapterDef } from './packs'
import * as rules from './progressLogic'
import { rememberLanguages } from '../languages'

let state: Promise<ProgressState> | undefined

async function load(): Promise<ProgressState> {
  const file = dataFile('progress.json')
  try {
    const saved = JSON.parse(await readFile(file, 'utf8')) as ProgressState
    rules.dropOldToolErrors(saved)
    await backfillMilestones(saved)
    await Promise.all(Object.keys(saved.chapters).map((key) => dropReplacedTasks(saved, key)))
    return saved
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
      console.error('progress.json is unreadable; keeping it aside and starting fresh', error)
      await rename(file, `${file}.broken-${Date.now()}`).catch(() => {})
    }
    return rules.emptyProgress()
  }
}

const getState = (): Promise<ProgressState> =>
  (state ??= load().then((loaded) => {
    rememberLanguages(loaded.languages)
    return loaded
  }))

/** Progress saved before milestones existed gets them with the dates they were reached. */
async function backfillMilestones(s: ProgressState): Promise<void> {
  rules.recordMilestones(s, await milestoneCatalog().catch(() => undefined))
}

/** Follows an update of the issue's tasks; an issue that cannot be read keeps its progress. */
async function dropReplacedTasks(s: ProgressState, key: string): Promise<void> {
  const chapter = s.chapters[key]
  if (!chapter) return
  try {
    const [labId, chapterId] = key.split('/')
    const { tasks } = await readChapterDef(contentDir(), safeId(labId), safeId(chapterId))
    rules.dropReplacedTasks(
      chapter,
      tasks.map((task) => task.id)
    )
  } catch {
    // Not on disk, or the library is replacing it: opening the issue tries again.
  }
}

/** Applies a change and saves it. */
async function update(change: (s: ProgressState) => void): Promise<ProgressState> {
  const s = await getState()
  rules.settleFreezes(s, new Date())
  change(s)
  rememberLanguages(s.languages)
  await writeWhole(dataFile('progress.json'), JSON.stringify(s))
  return s
}

export async function recordCheck(
  labId: string,
  chapterId: string,
  tasks: TaskDef[],
  results: CheckResult[]
): Promise<ProgressState> {
  const key = chapterKey(labId, chapterId)
  const wasFinished = !!(await getState()).chapters[key]?.completedAt
  const s = await update((s) => {
    rules.recordCheck(s, labId, chapterId, tasks, results, new Date())
    rules.recordMilestones(s)
  })
  // Only a newly finished issue can finish a repo or a roadmap.
  if (wasFinished || !s.chapters[key]?.completedAt) return s
  const catalog = await milestoneCatalog().catch(() => undefined)
  return catalog ? update((s) => rules.recordMilestones(s, catalog)) : s
}

export const getProgress = (): Promise<ProgressState> => getState()

export function saveTip(
  labId: string,
  chapterId: string,
  taskId: string,
  tip: string
): Promise<ProgressState> {
  return update((s) => rules.setTip(s, labId, chapterId, taskId, tip, new Date()))
}

/** Makes `next` the progress; the replaced file stays beside it, so the change can be undone. */
export async function replaceProgress(next: ProgressState): Promise<ProgressState> {
  const file = dataFile('progress.json')
  await writesDone(file)
  // A copy, so the progress on disk stays whole until the new one is written over it.
  await copyFile(file, `${file}.replaced-${Date.now()}`).catch((error: NodeJS.ErrnoException) => {
    if (error.code !== 'ENOENT') throw error
  })
  await backfillMilestones(next)
  state = Promise.resolve(next)
  return update(() => {})
}

export function register(): void {
  handle('progress', {
    get: () => update(() => {}),
    touch: async (labId, chapterId) => {
      await dropReplacedTasks(await getState(), chapterKey(labId, chapterId))
      return update((s) => rules.touch(s, labId, chapterId, new Date()))
    },
    setDailyGoal: (goal) => update((s) => rules.setDailyGoal(s, goal, new Date())),
    setLanguage: (labId, language) => update((s) => rules.setLanguage(s, safeId(labId), language)),
    showHint: (labId, chapterId, taskId, hint) =>
      update((s) =>
        rules.showHint(s, safeId(labId), safeId(chapterId), safeId(taskId), hint, new Date())
      )
  })
}
