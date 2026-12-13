/// <reference types="vite/client" />

declare const __APP_VERSION__: string

// The tokenizers of Monaco's languages, plain data without a language service behind them.
declare module 'monaco-editor/languages/definitions/*' {
  import type { languages } from 'monaco-editor'
  export const conf: languages.LanguageConfiguration
  export const language: languages.IMonarchLanguage
}
