// Task 1: find one tool by its number
// Task 2: find tools by a piece of their name
// Task 3: find tools by kind, deposit and whether they work
// Task 4: the newest tools, a page at a time
import { db } from './db.ts'
import { tools, type Tool } from './schema.ts'

// Task 1: undefined when there is no such tool.
export async function toolById(id: number): Promise<Tool | undefined> {
  throw new Error('Not implemented')
}

// Task 2: every tool with this text in its name, sorted by name.
export async function searchTools(text: string): Promise<Tool[]> {
  throw new Error('Not implemented')
}

export type ToolFilters = {
  kind?: Tool['kind']
  maxDepositPence?: number
  workingOnly?: boolean
}

// Task 3: a filter that is left out does not count.
export async function findTools(filters: ToolFilters): Promise<Tool[]> {
  throw new Error('Not implemented')
}

// Task 4: page 1 has the newest tools.
export async function newestTools({ page, size }: { page: number; size: number }): Promise<Tool[]> {
  throw new Error('Not implemented')
}
