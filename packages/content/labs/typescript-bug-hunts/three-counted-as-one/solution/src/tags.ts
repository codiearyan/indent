// Ticket: three costumes on the rail, and the scanner counts one.
//
// Task 1: read the tags without losing a digit.
// Task 2: follow the compiler: count them, and find the next free tag.
// Task 3 is in saved.ts.

// The tags in the text of a scan, one on every line.
export function readTags(text: string): bigint[] {
  return text
    .split('\n')
    .filter((line) => line.trim() !== '')
    .map((line) => BigInt(line))
}

// How many costumes hang on the rail. The scanner often reads the same tag twice.
export function countCostumes(tags: bigint[]): number {
  return new Set(tags).size
}

// The tag for the next new costume: one more than the highest.
export function nextTag(tags: bigint[]): bigint {
  let highest = 0n
  for (const tag of tags) {
    if (tag > highest) highest = tag
  }
  return highest + 1n
}
