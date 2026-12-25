import { describe, expect, it } from 'vitest'
import type { ProgressState } from '../../../../shared/types'
import { repoLanguage } from './repoLanguage'

const lab = { id: 'screens', languages: ['javascript' as const, 'typescript' as const] }
const started = { 'screens/one': {} } as unknown as ProgressState['chapters']

describe('repoLanguage', () => {
  it('asks once, for a repo with a choice that was never opened', () => {
    expect(repoLanguage(lab, { chapters: {} })).toBeNull()
    expect(
      repoLanguage(lab, { chapters: { 'screens-two/one': started['screens/one'] } })
    ).toBeNull()
    expect(repoLanguage(lab, { chapters: {}, languages: { screens: 'typescript' } })).toBe(
      'typescript'
    )
  })

  it('keeps JavaScript for work from before the choice and for a repo without one', () => {
    expect(repoLanguage(lab, { chapters: started })).toBe('javascript')
    expect(repoLanguage({ id: 'plain' }, { chapters: {} })).toBe('javascript')
  })
})
