// Relative imports keep this file loadable by vitest, which has no path aliases.
import type { CodeLanguage, LabSummary, ProgressState } from '../../../../shared/types'

/**
 * The language a repo is done in, or null while the learner still has to pick one. A repo that was
 * started before it had a choice stays in JavaScript.
 */
export function repoLanguage(
  lab: Pick<LabSummary, 'id' | 'languages'>,
  progress: Pick<ProgressState, 'chapters' | 'languages'>
): CodeLanguage | null {
  const picked = progress.languages?.[lab.id]
  if (picked) return picked
  const choice = (lab.languages?.length ?? 0) > 1
  const started = Object.keys(progress.chapters).some((key) => key.startsWith(`${lab.id}/`))
  return choice && !started ? null : 'javascript'
}
