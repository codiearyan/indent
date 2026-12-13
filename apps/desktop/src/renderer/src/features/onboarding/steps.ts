export type StepId = 'welcome' | 'goal' | 'ai' | 'editor' | 'language'

/** The setup's own steps, one cell each. */
export const STEPS: StepId[] = ['welcome', 'goal', 'ai', 'editor']

/** Off the setup's path: Welcome leads to it to pick the language of a first task. */
export const LANGUAGE_STEP = 'language' satisfies StepId

/** Null after the last step, and on the language step, which leaves for a task instead. */
export function nextStep(step: StepId): StepId | null {
  if (step === LANGUAGE_STEP) return null
  return STEPS[STEPS.indexOf(step) + 1] ?? null
}

export function prevStep(step: StepId): StepId | null {
  if (step === LANGUAGE_STEP) return 'welcome'
  return STEPS[STEPS.indexOf(step) - 1] ?? null
}

/** The step a cell stands for: the language step sits on Welcome's. */
export const stripStep = (step: StepId): StepId => (step === LANGUAGE_STEP ? 'welcome' : step)

/** One cell per step. A cell is done once the person has moved past it; `complete` fills the last. */
export function progressCells(step: StepId, complete = false): { id: StepId; done: boolean }[] {
  const at = STEPS.indexOf(stripStep(step))
  return STEPS.map((id, index) => ({ id, done: index < at || complete }))
}
