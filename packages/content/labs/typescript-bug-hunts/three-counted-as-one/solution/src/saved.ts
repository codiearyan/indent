// Task 3: the tags have to survive the night in a file. The demo writes tags.json with this.

export function saveTags(tags: bigint[]): string {
  return JSON.stringify(tags.map(String))
}

export function loadTags(text: string): bigint[] {
  const digits: string[] = JSON.parse(text)
  return digits.map((tag) => BigInt(tag))
}
