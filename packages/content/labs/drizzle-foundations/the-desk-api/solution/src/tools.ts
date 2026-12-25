import { and, asc, eq, lte } from 'drizzle-orm'
import { db } from './db.ts'
import { tools, type Tool } from './schema.ts'

export async function toolById(id: number): Promise<Tool | undefined> {
  const [tool] = await db.select().from(tools).where(eq(tools.id, id))
  return tool
}

export type ToolFilters = {
  kind?: Tool['kind']
  maxDepositPence?: number
}

/** A filter that is left out does not count. */
export async function findTools({ kind, maxDepositPence }: ToolFilters): Promise<Tool[]> {
  return db
    .select()
    .from(tools)
    .where(
      and(
        kind === undefined ? undefined : eq(tools.kind, kind),
        maxDepositPence === undefined ? undefined : lte(tools.depositPence, maxDepositPence)
      )
    )
    .orderBy(asc(tools.name))
}
