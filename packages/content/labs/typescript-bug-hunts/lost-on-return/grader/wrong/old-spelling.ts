// Ticket: eleven costumes came back on Saturday, and the shop has lost every one of them.
//
// Task 1: write the type Status and use it in Costume.
// Task 2: follow the compiler until it has nothing left to say.
// Task 3 is in guard.ts.

export type Status = 'on the rail' | 'on rail' | 'out' | 'mending'

export type Costume = { id: string; name: string; status: Status }

// Every new costume goes to Lionel first, who looks at its seams.
const blank: Costume = { id: '', name: '', status: 'mending' }

export function newCostume(id: string, name: string): Costume {
  return { ...blank, id, name }
}

export function handOut(costume: Costume): Costume {
  return { ...costume, status: 'out' }
}

export function takeBack(costume: Costume, torn: boolean): Costume {
  let next: Status = 'on the rail'
  if (torn) next = 'mending'
  return { ...costume, status: next }
}

// The ids of what Petronella can hire out right now.
export function readyToHire(costumes: Costume[]): string[] {
  return costumes.filter((costume) => costume.status === 'on the rail').map(({ id }) => id)
}

// The ids of what is waiting for Lionel's needle.
export function mendingList(costumes: Costume[]): string[] {
  return costumes.filter((costume) => costume.status === 'mending').map(({ id }) => id)
}
