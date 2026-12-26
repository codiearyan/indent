import { readTags } from '../src/tags.ts'

// readTags gives a list of whole numbers of any length
export const tags: bigint[] = readTags('1')

// @ts-expect-error: taking the tags for ordinary numbers
export const numbers: number[] = readTags('1')
