import { withTimeout } from '../src/later.ts'

type Photo = { object: string; sharp: boolean }
declare const photo: Promise<Photo>
declare const weather: Promise<string>

// A promise of text with a limit is still a promise of text
const report: string = await withTimeout(weather, 50)
// A promise of a photo with a limit is still a promise of a photo
const taken: Photo = await withTimeout(photo, 50)
const later: Promise<Photo> = withTimeout(photo, 50)
