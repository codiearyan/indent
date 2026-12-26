import type { WorkspaceFile } from '@shared/types'

const FROM_PACKAGE = /^\s*(?:import|export)\s(?:[^'"]*?\sfrom\s+)?['"]([^.'"][^'"]*)['"]/gm

/**
 * Whether TypeScript code of an issue imports a package the editor has no types for. What comes from
 * one is `any`, and so is the parameter of a callback given to it, through no fault of the learner.
 */
export function importsUntyped(files: Pick<WorkspaceFile, 'path' | 'content'>[]): boolean {
  return files.some(
    ({ path, content }) =>
      /\.[mc]?tsx?$/.test(path) &&
      [...content.matchAll(FROM_PACKAGE)].some(([, name]) => !/^react(-dom)?(\/|$)/.test(name))
  )
}
