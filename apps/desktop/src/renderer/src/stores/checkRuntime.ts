import type { RuntimeStatus } from '@shared/types'

/**
 * The runtime status as the checks of one issue see it. An issue that needs no repo tools waits
 * only for Node: an install going on, or one that failed, is no reason to hold its checks back.
 */
export function checkRuntime(
  status: RuntimeStatus | null,
  repoTools: boolean
): RuntimeStatus | null {
  if (!status || repoTools) return status
  // An error without details is Node itself, missing or too old.
  if (status.error && !status.details) return status
  return { node: status.node, ready: true }
}
