import { loadTags, saveTags } from '../src/saved.ts'

// Tags go in and text comes out
export const text: string = saveTags([5n])

// Tags come back
export const tags: bigint[] = loadTags(text)

// @ts-expect-error: taking the loaded tags for ordinary numbers
export const numbers: number[] = loadTags(text)

// @ts-expect-error: a list of ordinary numbers given to saveTags
saveTags([5])
