// Task 3: the tags have to survive the night in a file. The demo writes tags.json with this.

export function saveTags(tags: number[]): string {
  return JSON.stringify(tags)
}

export function loadTags(text: string): number[] {
  return JSON.parse(text)
}
