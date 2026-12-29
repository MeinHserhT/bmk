import { useEffect, useMemo, useRef } from 'react'
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
import { javascript } from '@codemirror/lang-javascript'
import { HighlightStyle, bracketMatching, indentOnInput, syntaxHighlighting } from '@codemirror/language'
import { Compartment, EditorState, StateEffect, StateField } from '@codemirror/state'
import {
  Decoration,
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
  placeholder as cmPlaceholder,
} from '@codemirror/view'
import type { DecorationSet } from '@codemirror/view'
import { tags } from '@lezer/highlight'
import type { CompileError, ThemeMode } from '../core/types'
import type { Translations } from '../i18n/translations'
import { AlertIcon, PlayIcon } from './Icons'

const setErrorLineEffect = StateEffect.define<number | null>()

const errorLineField = StateField.define<DecorationSet>({
  create() {
    return Decoration.none
  },
  update(decos, tr) {
    let next = decos.map(tr.changes)
    for (const effect of tr.effects) {
      if (effect.is(setErrorLineEffect)) {
        const lineNum = effect.value
        if (lineNum && lineNum >= 1 && lineNum <= tr.state.doc.lines) {
          const line = tr.state.doc.line(lineNum)
          next = Decoration.set([Decoration.line({ class: 'cm-error-line' }).range(line.from)])
        } else {
          next = Decoration.none
        }
      }
    }
    return next
  },
  provide: (f) => EditorView.decorations.from(f),
})

const lightHighlight = HighlightStyle.define([
  { tag: [tags.keyword, tags.controlKeyword, tags.operatorKeyword], color: '#9A2F0E', fontWeight: '600' },
  { tag: [tags.string, tags.special(tags.string)], color: '#15693B' },
  { tag: [tags.number, tags.bool, tags.null], color: '#0E5A8A' },
  { tag: [tags.comment, tags.lineComment, tags.blockComment], color: '#666057', fontStyle: 'italic' },
  { tag: [tags.function(tags.variableName), tags.function(tags.propertyName)], color: '#7A4212' },
  { tag: [tags.definition(tags.variableName), tags.variableName, tags.propertyName], color: '#181715' },
  { tag: [tags.operator, tags.punctuation], color: '#544F47' },
])

const darkHighlight = HighlightStyle.define([
  { tag: [tags.keyword, tags.controlKeyword, tags.operatorKeyword], color: '#F5956E', fontWeight: '600' },
  { tag: [tags.string, tags.special(tags.string)], color: '#86EFAC' },
  { tag: [tags.number, tags.bool, tags.null], color: '#7DD3FC' },
  { tag: [tags.comment, tags.lineComment, tags.blockComment], color: '#A8A095', fontStyle: 'italic' },
  { tag: [tags.function(tags.variableName), tags.function(tags.propertyName)], color: '#FCD34D' },
  { tag: [tags.definition(tags.variableName), tags.variableName, tags.propertyName], color: '#F3F0EA' },
  { tag: [tags.operator, tags.punctuation], color: '#B3ACA0' },
])

interface CodeEditorProps {
  value: string
  theme: ThemeMode
  t: Translations
  error?: CompileError
  showReverseBanner: boolean
  runFeedback: { kind: 'ok' | 'error'; message: string } | null
  pasteFeedback: string | null
  canRun: boolean
  canFormat: boolean
  onChange: (nextCode: string, source: 'paste' | 'edit') => void
  onPasteButton: () => void
  onFormat: () => void
  onRunCode: () => void
  onClear: () => void
  onReverseDecode: () => void
  onDismissReverse: () => void
  onDismissRunFeedback: () => void
}

export function CodeEditor({
  value,
  theme,
  t,
  error,
  showReverseBanner,
  runFeedback,
  pasteFeedback,
  canRun,
  canFormat,
  onChange,
  onPasteButton,
  onFormat,
  onRunCode,
  onClear,
  onReverseDecode,
  onDismissReverse,
  onDismissRunFeedback,
}: CodeEditorProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const viewRef = useRef<EditorView | null>(null)
  const onChangeRef = useRef(onChange)
  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  const themeCompartment = useMemo(() => new Compartment(), [])
  const placeholderCompartment = useMemo(() => new Compartment(), [])

  const highlightExtension = useMemo(
    () =>
      syntaxHighlighting(theme === 'dark' ? darkHighlight : lightHighlight, {
        fallback: true,
      }),
    [theme],
  )

  useEffect(() => {
    const parent = containerRef.current
    if (!parent) return

    const view = new EditorView({
      state: EditorState.create({
        doc: value,
        extensions: [
          lineNumbers(),
          highlightActiveLineGutter(),
          highlightActiveLine(),
          history(),
          indentOnInput(),
          bracketMatching(),
          javascript(),
          errorLineField,
          EditorView.lineWrapping,
          EditorView.contentAttributes.of({
            'aria-label': t.editorLabel,
          }),
          keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
          themeCompartment.of(highlightExtension),
          placeholderCompartment.of(cmPlaceholder(t.editorPlaceholder)),
          EditorView.updateListener.of((update) => {
            if (!update.docChanged) return
            const isExternal = update.transactions.some((tr) => tr.isUserEvent('bmk.external'))
            if (isExternal) return
            const isPaste = update.transactions.some((tr) => tr.isUserEvent('input.paste'))
            onChangeRef.current(update.state.doc.toString(), isPaste ? 'paste' : 'edit')
          }),
        ],
      }),
      parent,
    })

    viewRef.current = view
    return () => {
      view.destroy()
      viewRef.current = null
    }
    // Mount CodeMirror once; reactive updates are synced via dedicated effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const view = viewRef.current
    if (!view) return
    const current = view.state.doc.toString()
    if (current !== value) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value },
        userEvent: 'bmk.external',
      })
    }
  }, [value])

  useEffect(() => {
    const view = viewRef.current
    if (!view) return
    view.dispatch({
      effects: themeCompartment.reconfigure(highlightExtension),
    })
  }, [highlightExtension, themeCompartment])

  useEffect(() => {
    const view = viewRef.current
    if (!view) return
    view.dispatch({
      effects: placeholderCompartment.reconfigure(cmPlaceholder(t.editorPlaceholder)),
    })
  }, [placeholderCompartment, t.editorPlaceholder])

  useEffect(() => {
    const view = viewRef.current
    if (!view) return
    view.dispatch({
      effects: setErrorLineEffect.of(error?.line ?? null),
    })
  }, [error?.line])

  return (
    <section
      aria-labelledby="editor-heading"
      className="flex min-w-0 flex-col rounded-[10px] border"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-default)',
        boxShadow: 'var(--shadow-panel)',
      }}
    >
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b px-3.5 py-2.5 sm:px-4"
        style={{
          backgroundColor: 'var(--bg-subtle)',
          borderColor: 'var(--border-default)',
          borderTopLeftRadius: '9px',
          borderTopRightRadius: '9px',
        }}
      >
        <h2
          id="editor-heading"
          className="m-0 text-sm font-semibold tracking-tight"
          style={{ color: 'var(--text-primary)' }}
        >
          {t.editorHeading}
        </h2>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            id="btn-paste-code"
            onClick={onPasteButton}
            className="inline-flex min-h-[44px] sm:min-h-[36px] items-center rounded-[6px] border px-3 text-xs font-medium transition-colors"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            {t.pasteBtn}
          </button>

          <button
            type="button"
            id="btn-format-code"
            onClick={onFormat}
            disabled={!canFormat}
            className="inline-flex min-h-[44px] sm:min-h-[36px] items-center rounded-[6px] border px-3 text-xs font-medium transition-colors disabled:opacity-45"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            {t.formatBtn}
          </button>

          <button
            type="button"
            id="btn-run-code"
            onClick={onRunCode}
            disabled={!canRun}
            className="inline-flex min-h-[44px] sm:min-h-[36px] items-center gap-1.5 rounded-[6px] border px-3 text-xs font-semibold transition-colors disabled:opacity-45"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--accent-text)',
            }}
          >
            <PlayIcon className="h-3.5 w-3.5" />
            <span>{t.runBtn}</span>
          </button>

          <button
            type="button"
            id="btn-clear-code"
            onClick={onClear}
            disabled={!value}
            className="inline-flex min-h-[44px] sm:min-h-[36px] items-center rounded-[6px] border px-3 text-xs font-medium transition-colors disabled:opacity-45"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-secondary)',
            }}
          >
            {t.clearBtn}
          </button>
        </div>
      </div>

      {showReverseBanner && (
        <div
          id="reverse-decode-banner"
          role="region"
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 text-sm"
          style={{
            backgroundColor: 'var(--accent-tint)',
            borderColor: 'var(--border-default)',
            color: 'var(--accent-tint-text)',
          }}
        >
          <span className="font-medium">{t.reverseBannerTitle}</span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              id="btn-reverse-decode"
              onClick={onReverseDecode}
              className="inline-flex min-h-[44px] sm:min-h-[36px] items-center rounded-[6px] px-3 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-ink)',
              }}
            >
              {t.reverseBannerAction}
            </button>
            <button
              type="button"
              id="btn-reverse-ignore"
              onClick={onDismissReverse}
              className="inline-flex min-h-[44px] sm:min-h-[36px] items-center rounded-[6px] border px-3 text-xs font-medium"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            >
              {t.reverseBannerIgnore}
            </button>
          </div>
        </div>
      )}

      {pasteFeedback && (
        <div
          role="alert"
          className="flex items-center gap-2 border-b px-4 py-2 text-xs font-medium"
          style={{
            backgroundColor: 'var(--status-warning-bg)',
            borderColor: 'var(--border-default)',
            color: 'var(--status-warning)',
          }}
        >
          <AlertIcon className="h-4 w-4 shrink-0" />
          <span>{pasteFeedback}</span>
        </div>
      )}

      <div
        ref={containerRef}
        id="code-editor"
        className="bmk-cm-wrapper min-w-0 flex-1 overflow-hidden rounded-b-[9px]"
      />

      {runFeedback && (
        <div
          id="run-feedback-banner"
          role={runFeedback.kind === 'error' ? 'alert' : 'status'}
          className="flex items-center justify-between gap-2 border-t px-4 py-2 text-xs font-medium"
          style={{
            backgroundColor:
              runFeedback.kind === 'error' ? 'var(--status-error-bg)' : 'var(--status-success-bg)',
            borderColor: 'var(--border-default)',
            color: runFeedback.kind === 'error' ? 'var(--status-error)' : 'var(--status-success)',
            borderBottomLeftRadius: '9px',
            borderBottomRightRadius: '9px',
          }}
        >
          <span className="font-mono break-words">{runFeedback.message}</span>
          <button
            type="button"
            onClick={onDismissRunFeedback}
            className="shrink-0 rounded px-2 py-1 text-xs underline"
            style={{ color: 'inherit' }}
          >
            {t.dismiss}
          </button>
        </div>
      )}
    </section>
  )
}
