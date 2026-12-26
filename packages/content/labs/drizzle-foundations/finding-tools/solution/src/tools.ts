// Task 1: find one tool by its number
// Task 2: find tools by a piece of their name
// Task 3: find tools by kind, deposit and whether they work
// Task 4: the newest tools, a page at a time
import { and, asc, desc, eq, lte, sql } from 'drizzle-orm'
import { db } from './db.ts'
import { tools, type Tool } from './schema.ts'

// Task 1: undefined when there is no such tool.
export async function toolById(id: number): Promise<Tool | undefined> {
  const [tool] = await db.select().from(tools).where(eq(tools.id, id))
  return tool
}

// Task 2: every tool with this text in its name, sorted by name.
export async function searchTools(text: string): Promise<Tool[]> {
  const plain = text.replaceAll('!', '!!').replaceAll('%', '!%').replaceAll('_', '!_')
  return db
    .select()
    .from(tools)
    .where(sql`${tools.name} like ${`%${plain}%`} escape '!'`)
    .orderBy(asc(tools.name))
}

export type ToolFilters = {
  kind?: Tool['kind']
  maxDepositPence?: number
  workingOnly?: boolean
}

// Task 3: a filter that is left out does not count.
export async function findTools(filters: ToolFilters): Promise<Tool[]> {
  const { kind, maxDepositPence, workingOnly } = filters
  return db
    .select()
    .from(tools)
    .where(
      and(
        kind === undefined ? undefined : eq(tools.kind, kind),
        maxDepositPence === undefined ? undefined : lte(tools.depositPence, maxDepositPence),
        workingOnly ? eq(tools.working, true) : undefined
      )
    )
}

// Task 4: page 1 has the newest tools.
export async function newestTools({ page, size }: { page: number; size: number }): Promise<Tool[]> {
  return db
    .select()
    .from(tools)
    .orderBy(desc(tools.addedOn), desc(tools.id))
    .limit(size)
    .offset((page - 1) * size)
}
