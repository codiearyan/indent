import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import type { ChapterDef, LabMeta } from '@shared/types'
import { FIRST_TASKS } from './firstTasks'

const path = (rel: string): string =>
  fileURLToPath(new URL(`../../../../../../../${rel}`, import.meta.url))
const json = <T>(rel: string): T => JSON.parse(readFileSync(path(rel), 'utf8')) as T

describe('FIRST_TASKS', () => {
  const shipped = readFileSync(path('apps/desktop/electron-builder.yml'), 'utf8')

  it.each(FIRST_TASKS)('$language opens the first task of a repo that ships', (first) => {
    const lab = json<LabMeta>(`packages/content/labs/${first.labId}/lab.json`)
    expect(lab.language).toBe(first.language)
    expect(lab.parts[0].chapters[0]).toBe(first.chapterId)
    expect(shipped).toContain(`- labs/${first.labId}/**`)

    const dir = `packages/content/labs/${first.labId}/${first.chapterId}`
    const chapter = json<ChapterDef>(`${dir}/chapter.json`)
    expect(chapter.tasks[0].id).toBe(first.taskId)
    expect(existsSync(path(`${dir}/starter/${chapter.tasks[0].file}`))).toBe(true)
    expect(first.repoTools).toBe(chapter.repoTools !== false)
    expect(first.tools).toEqual(['node', ...(lab.tools ?? []).filter((tool) => tool !== 'node')])
  })

  it('offers JavaScript first, and its first task runs before the repo tools are downloaded', () => {
    const [first] = FIRST_TASKS
    expect(first.language).toBe('javascript')
    const chapter = json<ChapterDef>(
      `packages/content/labs/${first.labId}/${first.chapterId}/chapter.json`
    )
    expect(chapter.repoTools).toBe(false)
  })
})
