// Ticket: one wrong number, and the label printer stops in the middle of forty labels.
//
// Task 1: make findCostume admit that it can come back with nothing.
// Task 2: answer for that everywhere the compiler points at.
// Task 3 is in guard.ts.

export type Costume = { id: string; name: string; rail: number; size?: string }

export function findCostume(costumes: Costume[], id: string): Costume | undefined {
  return costumes.find((costume) => costume.id === id)
}

export function labelFor(costumes: Costume[], id: string): string {
  const costume = findCostume(costumes, id)
  if (!costume) return `${id} is not in the list`
  const size = costume.size ? `, size ${costume.size.toUpperCase()}` : ''
  return `${costume.id} ${costume.name}${size}, rail ${costume.rail}`
}

export function printLabels(costumes: Costume[], ids: string[]): string[] {
  return ids.map((id) => labelFor(costumes, id))
}

export function moveTo(costumes: Costume[], id: string, rail: number): boolean {
  const costume = findCostume(costumes, id)
  if (!costume) return false
  costume.rail = rail
  return true
}
