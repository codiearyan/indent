import type { CodeLanguage } from '@shared/types'

let chosen: Record<string, CodeLanguage> = {}

/** Called with the progress whenever it is read or changed, so every path below follows it. */
export function rememberLanguages(languages: Record<string, CodeLanguage> = {}): void {
  chosen = languages
}

/** The folder a repo's chosen language has in each issue; undefined for JavaScript, which has none. */
export function variantOf(labId: string): CodeLanguage | undefined {
  const language = Object.hasOwn(chosen, labId) ? chosen[labId] : undefined
  return language === 'javascript' ? undefined : language
}
