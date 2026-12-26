// Task 2: add one tool
// Task 3: add a whole list of tools
import { db } from './db.ts'
import { tools, type NewTool, type Tool } from './schema.ts'

export async function allTools(): Promise<Tool[]> {
  return db.select().from(tools)
}

// Task 2: gives back the new row, with everything the table filled in.
export async function addTool(tool: NewTool): Promise<Tool> {
  throw new Error('Not implemented')
}

// Task 3: gives back how many tools went in.
export async function addTools(list: NewTool[]): Promise<number> {
  throw new Error('Not implemented')
}
