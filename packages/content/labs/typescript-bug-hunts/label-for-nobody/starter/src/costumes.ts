// Ticket: one wrong number, and the label printer stops in the middle of forty labels.
//
// Task 1: make findCostume admit that it can come back with nothing.
// Task 2: answer for that everywhere the compiler points at.
// Task 3 is in guard.ts.

export type Costume = { id: string; name: string; rail: number; size?: string }

// The compiler said this could be undefined. It is always in the list, so I told it so. Lionel
export function findCostume(costumes: Costume[], id: string): Costume {
  return costumes.find((costume) => costume.id === id) as Costume
}

export function labelFor(costumes: Costume[], id: string): string {
  const costume = findCostume(costumes, id)
  return `${costume.id} ${costume.name}, size ${costume.size!.toUpperCase()}, rail ${costume.rail}`
}

export function printLabels(costumes: Costume[], ids: string[]): string[] {
  return ids.map((id) => labelFor(costumes, id))
}

export function moveTo(costumes: Costume[], id: string, rail: number) {
  findCostume(costumes, id).rail = rail
}
