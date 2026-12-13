import { describe, expect, it } from 'vitest'
import { LANGUAGE_STEP, STEPS, nextStep, prevStep, progressCells, stripStep } from './steps'

describe('nextStep and prevStep', () => {
  it('walk the four steps forward and stop after the last', () => {
    expect(STEPS).toEqual(['welcome', 'goal', 'ai', 'editor'])
    expect(nextStep('welcome')).toBe('goal')
    expect(nextStep('goal')).toBe('ai')
    expect(nextStep('ai')).toBe('editor')
    expect(nextStep('editor')).toBeNull()
  })

  it('walk back and stop before the first', () => {
    expect(prevStep('editor')).toBe('ai')
    expect(prevStep('ai')).toBe('goal')
    expect(prevStep('goal')).toBe('welcome')
    expect(prevStep('welcome')).toBeNull()
  })
})

describe('progressCells', () => {
  it('fills a cell for every step already passed', () => {
    expect(progressCells('welcome').map((c) => c.done)).toEqual([false, false, false, false])
    expect(progressCells('goal').map((c) => c.done)).toEqual([true, false, false, false])
    expect(progressCells('editor').map((c) => c.done)).toEqual([true, true, true, false])
  })

  it('fills the last cell once the setup is complete', () => {
    expect(progressCells('editor', true).map((c) => c.done)).toEqual([true, true, true, true])
  })
})

describe('the language step', () => {
  it('leads back to Welcome and leaves the setup instead of going on', () => {
    expect(STEPS).not.toContain(LANGUAGE_STEP)
    expect(prevStep(LANGUAGE_STEP)).toBe('welcome')
    expect(nextStep(LANGUAGE_STEP)).toBeNull()
  })

  it("shows Welcome's cells", () => {
    expect(stripStep(LANGUAGE_STEP)).toBe('welcome')
    expect(progressCells(LANGUAGE_STEP)).toEqual(progressCells('welcome'))
  })
})
