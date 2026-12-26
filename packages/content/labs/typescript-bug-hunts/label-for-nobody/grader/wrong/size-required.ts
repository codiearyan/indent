// Ticket: one wrong number, and the label printer stops in the middle of forty labels.
//
// Task 1: make findCostume admit that it can come back with nothing.
// Task 2: answer for that everywhere the compiler points at.
// Task 3 is in guard.ts.

export type Costume = { id: string; name: string; rail: number; size: string }

export function findCostume(costumes: Costume[], id: string): Costume | undefined {
  return costumes.find((costume) => costume.id === id)
}
