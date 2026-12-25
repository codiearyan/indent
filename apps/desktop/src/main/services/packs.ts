import { readdir, readFile } from 'fs/promises'
import { basename, join } from 'path'
import type {
  Chapter,
  ChapterDef,
  ChapterVariant,
  CodeLanguage,
  LabMeta,
  LabSummary,
  PathDef
} from '../../shared/types'

async function readJson<T>(file: string): Promise<T> {
  return JSON.parse(await readFile(file, 'utf8')) as T
}

const readLab = (root: string, labId: string): Promise<LabMeta> =>
  readJson<LabMeta>(join(root, 'labs', labId, 'lab.json'))

export const readChapterDef = (
  root: string,
  labId: string,
  chapterId: string
): Promise<ChapterDef> => readJson<ChapterDef>(join(root, 'labs', labId, chapterId, 'chapter.json'))

async function readLabSummary(root: string, labId: string): Promise<LabSummary> {
  const lab = await readLab(root, labId)
  const order = lab.parts.flatMap((part) =>
    part.chapters.map((chapterId) => ({ chapterId, part: part.title }))
  )
  const defs = await Promise.all(
    order.map(({ chapterId }) => readChapterDef(root, labId, chapterId))
  )
  const chapters = order.map(({ chapterId, part }, index) => ({
    id: chapterId,
    number: index + 1,
    title: defs[index].title,
    part,
    taskCount: defs[index].tasks.length,
    points: defs[index].tasks.reduce((sum, task) => sum + task.points, 0)
  }))
  return { ...lab, id: labId, chapters }
}

export async function listLabs(root: string): Promise<LabSummary[]> {
  const entries = await readdir(join(root, 'labs'), { withFileTypes: true }).catch(() => [])
  const labs: LabSummary[] = []
  // One repo at a time: its issues are read together, and a growing library stays within
  // the number of files a process may hold open.
  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name.startsWith('.')) continue
    try {
      labs.push(await readLabSummary(root, entry.name))
    } catch (error) {
      console.warn(`Skipping lab ${entry.name}:`, error)
    }
  }
  return labs
}

/**
 * Turns the script file names in a text into the ones the issue has in another language, so what
 * is written once (`App.jsx`) reads right there too (`App.tsx`).
 */
export async function renamer(
  chapterDir: string,
  language?: CodeLanguage
): Promise<(text: string) => string> {
  if (!language) return (text) => text
  const files = await readdir(join(chapterDir, language), { recursive: true })
  const names = new Map(
    files
      .filter((file) => /\.tsx?$/.test(file))
      .map((file) => [basename(file).replace(/\.ts(x?)$/, '.js$1'), basename(file)])
  )
  return (text) => text.replace(/[\w-]+(?:\.[\w-]+)*\.jsx?\b/g, (name) => names.get(name) ?? name)
}

async function readVariant(
  dir: string,
  language: CodeLanguage
): Promise<{ def: ChapterDef; lesson: string }> {
  const [rename, text, lesson, own] = await Promise.all([
    renamer(dir, language),
    readFile(join(dir, 'chapter.json'), 'utf8'),
    readFile(join(dir, language, 'lesson.md'), 'utf8'),
    readJson<ChapterVariant>(join(dir, language, 'chapter.json')).catch(
      (error: NodeJS.ErrnoException): ChapterVariant => {
        if (error.code === 'ENOENT') return {}
        throw error
      }
    )
  ])
  const def = JSON.parse(rename(text)) as ChapterDef
  return {
    def: {
      ...def,
      terminal: own.terminal ?? def.terminal,
      tasks: def.tasks.map((task) => ({ ...task, ...own.tasks?.[task.id] }))
    },
    lesson
  }
}

/** Ids must already be validated with safeId. `language` is one other than JavaScript. */
export async function getChapter(
  root: string,
  labId: string,
  chapterId: string,
  language?: CodeLanguage
): Promise<Chapter> {
  const lab = await readLab(root, labId)
  const order = lab.parts.flatMap((part) => part.chapters)
  const index = order.indexOf(chapterId)
  if (index === -1) throw new Error(`Issue ${chapterId} is not part of repo ${labId}`)
  const dir = join(root, 'labs', labId, chapterId)
  const { def, lesson } = language
    ? await readVariant(dir, language)
    : {
        def: await readChapterDef(root, labId, chapterId),
        lesson: await readFile(join(dir, 'lesson.md'), 'utf8')
      }
  return {
    ...def,
    id: chapterId,
    labId,
    labTitle: lab.title,
    number: index + 1,
    lesson,
    prevChapterId: order[index - 1],
    nextChapterId: order[index + 1]
  }
}

export const listPaths = (root: string): Promise<PathDef[]> =>
  readJson<PathDef[]>(join(root, 'paths.json'))
