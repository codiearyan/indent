import { retry } from '../src/later.ts'

type Photo = { object: string; sharp: boolean }
declare function takePhoto(): Promise<Photo>
declare function askWeather(): Promise<string>

// Retrying work that brings text brings text
const report: string = await retry(askWeather, 3)
// Retrying work that brings a photo brings a photo
const taken: Photo = await retry(() => takePhoto(), 2)
const later: Promise<Photo> = retry(takePhoto, 2)
