import { activeProvider, useAi } from '@/features/ai/aiStore'
import { track } from '@/lib/telemetry'
import { viewTransition } from '@/lib/viewTransition'
import { useSettings } from '@/stores/settings'
import type { FirstTask } from './firstTasks'
import type { StepId } from './steps'

/** Where the setup opens: the step a first task handed back to, and when the setup was first shown. */
interface Resume {
  step: StepId
  since: number | null
}

let resume: Resume = { step: 'welcome', since: null }

export const resumePoint = (): Resume => resume

/** Once the setup has opened where it was asked to; read and forget apart, as React may render twice. */
export function forgetResumePoint(): void {
  resume = { step: 'welcome', since: null }
}

export function trackSetupFinished(from: string): void {
  const { config } = useAi.getState()
  track('onboarding_finished', {
    from,
    ai: config?.enabled === false ? 'off' : (activeProvider(config)?.kind ?? 'none')
  })
}

/** Leaves the setup for the first task of a language; `since` is when the setup was shown. */
export function startTrial(first: FirstTask, since: number): void {
  track('first_task_started', { language: first.language })
  const { labId, chapterId, taskId, language } = first
  window.location.hash = `#/learn/${labId}/${chapterId}`
  viewTransition('onboarding-finish', () =>
    useSettings.getState().setTrial({ labId, chapterId, taskId, language, since })
  )
}

/** Back to the setup at `step`. The issue keeps what was written in it. */
export function leaveTrial(step: StepId): void {
  resume = { step, since: useSettings.getState().trial?.since ?? null }
  window.location.hash = '#/'
  viewTransition('onboarding-finish', () => useSettings.getState().setTrial(null))
}

/** Ends the setup from the issue: the learner stays on it, and what the setup asks keeps its default. */
export function continueTrial(): void {
  trackSetupFinished('first-task')
  const settings = useSettings.getState()
  settings.setTrial(null)
  settings.setOnboarded(true)
}
