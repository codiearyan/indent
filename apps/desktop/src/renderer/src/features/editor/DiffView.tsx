import { useEffect, useRef, useState } from 'react'
import { FileInputIcon, XIcon } from 'lucide-react'
import * as javascript from 'monaco-editor/languages/definitions/javascript/javascript'
import * as typescript from 'monaco-editor/languages/definitions/typescript/typescript'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { fontStack } from '@/lib/fonts'
import { useSettings } from '@/stores/settings'
import { useWorkspace } from '@/stores/workspace'
import { ChangeLetter, FileTypeIcon } from './FileTab'
import { fileChange, type FileChange } from './fileChange'
import { focusEditorSoon } from './editors'
import { languageFor, monaco, uriFor } from './monaco'

// A JavaScript or TypeScript model joins the language service's one program, where a starter copy
// beside the learner's file would report every top-level name as declared twice. The copies get
// languages with the same colours and no service behind them.
const PLAIN: Record<string, string> = {
  javascript: 'indent-plain-javascript',
  typescript: 'indent-plain-typescript'
}
for (const [id, definition] of [
  [PLAIN.javascript, javascript],
  [PLAIN.typescript, typescript]
] as const) {
  monaco.languages.register({ id })
  monaco.languages.setLanguageConfiguration(id, definition.conf)
  monaco.languages.setMonarchTokensProvider(id, definition.language)
}

const plainLanguage = (path: string): string => {
  const language = languageFor(path)
  return PLAIN[language] ?? language
}

/** The starter's text of a file in a model of its own, never a workspace file's. */
function starterModel(path: string, text: string): monaco.editor.ITextModel {
  const uri = monaco.Uri.from({ scheme: 'starter', path: `/${path}` })
  const model = monaco.editor.getModel(uri)
  if (model) {
    if (model.getValue() !== text) model.setValue(text)
    return model
  }
  return monaco.editor.createModel(text, plainLanguage(path), uri)
}

const shared: monaco.editor.IEditorOptions = {
  readOnly: true,
  domReadOnly: true,
  automaticLayout: true,
  scrollBeyondLastLine: false,
  minimap: { enabled: false },
  renderLineHighlight: 'none',
  padding: { top: 12 },
  scrollbar: { verticalScrollbarSize: 10, horizontalScrollbarSize: 10 },
  readOnlyMessage: { value: 'Changes are shown read only. Open the file to edit it.' }
}

/** Font, size and wrapping as the editor has them. */
function useEditorLook(editor: monaco.editor.IEditor | null): void {
  const typography = useSettings((s) => s.typography)
  const scale = useSettings((s) => s.textScale.editor)
  const wordWrap = useSettings((s) => s.editor.wordWrap)
  useEffect(() => {
    editor?.updateOptions({
      fontFamily: fontStack(typography.monoFont, 'mono'),
      fontSize: Math.round(typography.monoSize * scale),
      lineHeight: typography.lineHeight,
      fontLigatures: typography.ligatures,
      wordWrap: wordWrap ? 'on' : 'off'
    })
    monaco.editor.remeasureFonts()
  }, [editor, typography, scale, wordWrap])
}

/**
 * A file's changes since the starter, read only, over the editor groups, which stay as they were.
 * An edited file shows both versions side by side; a new or deleted one, the one text there is.
 */
export function DiffView({ path }: { path: string }): React.JSX.Element {
  const exists = useWorkspace((s) => s.files.some((f) => f.path === path))
  const change = useWorkspace((s) => {
    const file = s.files.find((f) => f.path === path)
    return file ? fileChange(s.starter, file) : path in s.starter ? 'deleted' : null
  })

  const close = (): void => {
    useWorkspace.getState().showDiff(null)
    focusEditorSoon()
  }
  const open = (): void => {
    useWorkspace.getState().openFile(path)
    focusEditorSoon()
  }
  const slash = path.lastIndexOf('/')

  return (
    <div
      role="region"
      aria-label={`Changes to ${path}`}
      className="absolute inset-0 z-10 flex flex-col bg-editor"
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || event.defaultPrevented) return
        event.preventDefault()
        close()
      }}
    >
      <div className="flex h-9 shrink-0 items-center gap-2 border-b border-border pr-1.5 pl-3">
        <FileTypeIcon path={path} />
        <span className="min-w-0 truncate font-mono text-[13px]">
          {slash !== -1 && (
            <span className="text-muted-foreground">{path.slice(0, slash + 1)}</span>
          )}
          {path.slice(slash + 1)}
        </span>
        <span className="w-4 shrink-0">
          <ChangeLetter change={change} />
        </span>
        <span className="shrink-0 text-xs text-muted-foreground">Since starter</span>
        <div className="ml-auto flex shrink-0 items-center gap-1">
          {exists && (
            <Button variant="ghost" size="xs" onClick={open} className="text-muted-foreground">
              <FileInputIcon />
              Open file
            </Button>
          )}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label="Close changes"
                onClick={close}
                className="text-muted-foreground hover:text-foreground [&_svg]:stroke-[1.5]"
              >
                <XIcon className="size-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Close changes</TooltipContent>
          </Tooltip>
        </div>
      </div>
      <Note change={change} />
      {change === 'new' || change === 'deleted' ? (
        <WholeFile key={change} path={path} change={change} />
      ) : (
        <SideBySide path={path} />
      )}
    </div>
  )
}

function Note({ change }: { change: FileChange }): React.JSX.Element | null {
  const text =
    change === null
      ? 'This file is back to its starter. No changes to show.'
      : change === 'new'
        ? 'A new file. The starter did not have it.'
        : change === 'deleted'
          ? 'Deleted. This is the text it had in the starter.'
          : null
  if (!text) return null
  return (
    <p className="shrink-0 border-b border-rule px-3 py-1.5 text-[13px] text-muted-foreground">
      {text}
    </p>
  )
}

/** The starter on the left, the file as it is now on the right, edits not yet saved included. */
function SideBySide({ path }: { path: string }): React.JSX.Element {
  const hostRef = useRef<HTMLDivElement>(null)
  const [diff, setDiff] = useState<monaco.editor.IStandaloneDiffEditor | null>(null)
  const original = useWorkspace((s) => s.starter[path] ?? '')
  useEditorLook(diff)

  // Before the editor's own effect, so on leaving the models are let go before it is disposed.
  useEffect(() => {
    const modified = monaco.editor.getModel(uriFor(path))
    if (!diff || !modified) return
    const left = starterModel(path, original)
    diff.setModel({ original: left, modified })
    return () => {
      diff.setModel(null)
      left.dispose()
    }
  }, [diff, path, original])

  useEffect(() => {
    const editor = monaco.editor.createDiffEditor(hostRef.current!, {
      ...shared,
      originalEditable: false,
      renderSideBySide: true,
      // The editor beside the lesson is often narrower than Monaco's own breakpoint.
      renderSideBySideInlineBreakpoint: 520,
      ignoreTrimWhitespace: false,
      renderOverviewRuler: false
    })
    setDiff(editor)
    return () => {
      editor.dispose()
      setDiff(null)
    }
  }, [])

  return <div ref={hostRef} className="min-h-0 flex-1" />
}

/** A file only one side has: all of it is added, or all of it was removed. */
function WholeFile({
  path,
  change
}: {
  path: string
  change: 'new' | 'deleted'
}): React.JSX.Element {
  const hostRef = useRef<HTMLDivElement>(null)
  const [editor, setEditor] = useState<monaco.editor.IStandaloneCodeEditor | null>(null)
  const original = useWorkspace((s) => s.starter[path] ?? '')
  useEditorLook(editor)

  useEffect(() => {
    const model =
      change === 'new' ? monaco.editor.getModel(uriFor(path)) : starterModel(path, original)
    if (!editor || !model) return
    editor.setModel(model)
    const tint = editor.createDecorationsCollection()
    const paint = (): void => {
      tint.set([
        {
          range: model.getFullModelRange(),
          options: {
            isWholeLine: true,
            className: change === 'new' ? 'line-insert' : 'line-delete'
          }
        }
      ])
    }
    paint()
    const typed = model.onDidChangeContent(paint)
    return () => {
      typed.dispose()
      tint.clear()
      editor.setModel(null)
      if (change === 'deleted') model.dispose()
    }
  }, [editor, path, change, original])

  useEffect(() => {
    const created = monaco.editor.create(hostRef.current!, { ...shared, model: null })
    setEditor(created)
    return () => {
      created.dispose()
      setEditor(null)
    }
  }, [])

  return <div ref={hostRef} className="min-h-0 flex-1" />
}
