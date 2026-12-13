import { describe, expect, it } from 'vitest'
import { changedFiles, fileChange } from './fileChange'

const starter = { 'src/a.js': 'export const a = 1\n' }

describe('fileChange', () => {
  it('is null while a file matches its starter', () => {
    expect(fileChange(starter, { path: 'src/a.js', content: 'export const a = 1\n' })).toBeNull()
  })

  it('is modified once the content differs', () => {
    expect(fileChange(starter, { path: 'src/a.js', content: 'export const a = 2\n' })).toBe(
      'modified'
    )
  })

  it('is new for a file the starter does not have', () => {
    expect(fileChange(starter, { path: 'src/b.js', content: '' })).toBe('new')
  })

  it('answers again for a file once the starter it is compared with changes', () => {
    const file = { path: 'src/a.js', content: 'export const a = 1\n' }
    expect(fileChange(starter, file)).toBeNull()
    expect(fileChange({ 'src/a.js': 'updated\n' }, file)).toBe('modified')
    expect(fileChange({}, file)).toBe('new')
    expect(fileChange(starter, file)).toBeNull()
  })
})

describe('changedFiles', () => {
  const given = { 'src/a.js': 'a\n', 'src/b.js': 'b\n', 'README.md': 'read me\n' }

  it('lists edited, new and deleted files by path, and leaves unchanged ones out', () => {
    const files = [
      { path: 'src/a.js', content: 'a changed\n' },
      { path: 'README.md', content: 'read me\n' },
      { path: 'src/c.js', content: 'c\n' }
    ]
    expect(changedFiles(given, files)).toEqual([
      { path: 'src/a.js', change: 'modified' },
      { path: 'src/b.js', change: 'deleted' },
      { path: 'src/c.js', change: 'new' }
    ])
  })

  it('is empty once every file is back to its starter', () => {
    const files = Object.entries(given).map(([path, content]) => ({ path, content }))
    expect(changedFiles(given, files)).toEqual([])
  })
})
