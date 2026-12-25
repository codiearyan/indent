// Task 2: add one tool
// Task 3: add a whole list of tools
import { db } from './db.ts'
import { tools, type NewTool, type Tool } from './schema.ts'

export async function allTools(): Promise<Tool[]> {
  return db.select().from(tools)
}

// Task 2: gives back the new row, with everything the table filled in.
export async function addTool(tool: NewTool): Promise<Tool> {
  const [added] = await db.insert(tools).values(tool).returning()
  return added
}

// Task 3: gives back how many tools went in.
export async function addTools(list: NewTool[]): Promise<number> {
  if (list.length === 0) return 0
  const result = await db.insert(tools).values(list)
  return Number(result.changes)
}
