// Task 2: read every tool
// Task 3: the text on a shelf label
import { db } from './db.ts'
import { tools, type Tool } from './schema.ts'

// Task 2
export async function allTools() {
  return db.select().from(tools)
}

// Task 3
export function shelfLabel(tool: Tool): string {
  return `${tool.name} (${tool.kind}), deposit £${(tool.depositPence / 100).toFixed(2)}`
}
