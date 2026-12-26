// Task 1: mark a tool broken or fixed
// Task 2: raise the deposit of every tool of a kind
// Task 3: remove one tool, and remove everything that is broken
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
  throw new Error('Not implemented')
}

// Task 2: gives back how many tools were changed.
export async function raiseDeposits(kind: Tool['kind'], byPence: number): Promise<number> {
  throw new Error('Not implemented')
}

// Task 3: true when the tool was there.
export async function removeTool(id: number): Promise<boolean> {
  throw new Error('Not implemented')
}

// Task 3: gives back the names of what was removed, sorted.
export async function removeBroken(): Promise<string[]> {
  throw new Error('Not implemented')
}
