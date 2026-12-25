// Task 1: mark a tool broken or fixed
// Task 2: raise the deposit of every tool of a kind
// Task 3: remove one tool, and remove everything that is broken
import { eq, sql } from 'drizzle-orm'
import { db } from './db.ts'
import { tools, type Tool } from './schema.ts'

export async function allTools(): Promise<Tool[]> {
  return db.select().from(tools)
}

// Task 1: gives back the changed tool, or undefined when there is no such tool.
export async function setWorking(
  id: number,
  working: boolean,
  note?: string
): Promise<Tool | undefined> {
  const [tool] = await db
    .update(tools)
    .set({ working, note: working ? null : note })
    .where(eq(tools.id, id))
    .returning()
  return tool
}

// Task 2: gives back how many tools were changed.
export async function raiseDeposits(kind: Tool['kind'], byPence: number): Promise<number> {
  const result = await db
    .update(tools)
    .set({ depositPence: sql`${tools.depositPence} + ${byPence}` })
    .where(eq(tools.kind, kind))
  return Number(result.changes)
}

// Task 3: true when the tool was there.
export async function removeTool(id: number): Promise<boolean> {
  const result = await db.delete(tools).where(eq(tools.id, id))
  return result.changes > 0
}

// Task 3: gives back the names of what was removed, sorted.
export async function removeBroken(): Promise<string[]> {
  const removed = await db
    .delete(tools)
    .where(eq(tools.working, false))
    .returning({ name: tools.name })
  return removed.map((tool) => tool.name).sort()
}
