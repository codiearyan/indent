import type { ToolId } from '@shared/types'

/** A language the setup offers to try, and the task a learner starts it with. */
export interface FirstTask {
  /** The language's id, as `LanguageIcon` and `languageName` know it. */
  language: string
  labId: string
  chapterId: string
  taskId: string
  /** What the computer needs for its checks: Node always, and the language's own when it has one. */
  tools: ToolId[]
  /** Its checks wait for the repo tools, which download once; `repoTools` of its chapter.json. */
  repoTools: boolean
}

/**
 * Each first task was run with its starter (every task fails) and its solution (every task
 * passes). Add a language here only once that holds for its first issue, which ships in the app.
 */
export const FIRST_TASKS: FirstTask[] = [
  {
    language: 'javascript',
    labId: 'js-foundations',
    chapterId: 'first-line',
    taskId: 'welcome',
    tools: ['node'],
    repoTools: false
  },
  {
    language: 'python',
    labId: 'python-foundations',
    chapterId: 'first-line',
    taskId: 'welcome',
    tools: ['node', 'python'],
    repoTools: false
  },
  {
    language: 'typescript',
    labId: 'typescript-foundations',
    chapterId: 'read-the-compiler',
    taskId: 'shelf',
    tools: ['node'],
    repoTools: true
  },
  {
    language: 'html',
    labId: 'html-css-foundations',
    chapterId: 'first-page',
    taskId: 'doctype',
    tools: ['node'],
    repoTools: true
  }
]
