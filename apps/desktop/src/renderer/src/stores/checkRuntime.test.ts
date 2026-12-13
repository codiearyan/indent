import { describe, expect, it } from 'vitest'
import { checkRuntime } from './checkRuntime'

const installing = { node: 'v22.18.0', ready: false, installing: true, progress: 0.4 }
const failed = {
  node: 'v22.18.0',
  ready: false,
  error: 'The repo tools could not be downloaded.',
  details: 'ENOTFOUND github.com'
}
const noNode = { node: null, ready: false, error: 'Checks need Node.js.' }

describe('checkRuntime', () => {
  it('passes the status through for an issue that needs the repo tools', () => {
    expect(checkRuntime(installing, true)).toBe(installing)
    expect(checkRuntime(failed, true)).toBe(failed)
  })

  it('is ready for an issue without repo tools while they install or after they failed', () => {
    expect(checkRuntime(installing, false)).toEqual({ node: 'v22.18.0', ready: true })
    expect(checkRuntime(failed, false)).toEqual({ node: 'v22.18.0', ready: true })
  })

  it('still waits for Node itself', () => {
    expect(checkRuntime(noNode, false)).toBe(noNode)
  })

  it('knows nothing before the first status arrives', () => {
    expect(checkRuntime(null, false)).toBeNull()
  })
})
