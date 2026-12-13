import { create } from 'zustand'
import type { RuntimeStatus } from '@shared/types'
import { api } from '@/lib/api'
import { track } from '@/lib/telemetry'
import { checkRuntime } from './checkRuntime'
import { useWorkspace } from './workspace'

/** The repo tools (the runtime dependencies in the work folder), as the main process reports them. */
export const useRuntime = create<{ status: RuntimeStatus | null }>()(() => ({ status: null }))

export const retryRuntime = (): void => void api.checks.ensureRuntime()

/** A part of the runtime status as the checks of the open issue see it (see `checkRuntime`). */
export function useCheckRuntime<T>(select: (status: RuntimeStatus | null) => T): T {
  const repoTools = useWorkspace((s) => s.chapter?.repoTools !== false)
  return useRuntime((s) => select(checkRuntime(s.status, repoTools)))
}

void api.checks.runtimeStatus().then((status) => useRuntime.setState({ status }))
api.checks.onRuntime((status) => {
  useRuntime.setState({ status })
  // Only the status that ends an install carries `via` or `failure`.
  if (status.via) track('repo_tools_install', { result: 'ready', via: status.via })
  else if (status.failure) track('repo_tools_install', { result: status.failure })
})
