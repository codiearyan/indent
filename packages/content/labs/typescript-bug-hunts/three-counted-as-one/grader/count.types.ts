import { countCostumes, nextTag } from '../src/tags.ts'

// Both take a list of tags as readTags should give them
export const count: number = countCostumes([5n, 6n])

// The next tag is a tag itself
export const next: bigint = nextTag([5n, 6n])

// @ts-expect-error: a list of ordinary numbers given to nextTag
nextTag([5, 6])

// @ts-expect-error: a list of ordinary numbers given to countCostumes
countCostumes([5, 6])
