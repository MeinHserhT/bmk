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
  {
    tag: [
      tags.keyword,
      tags.controlKeyword,
      tags.operatorKeyword,
      tags.definitionKeyword,
      tags.moduleKeyword,
    ],
    color: '#0C2340',
    fontWeight: '600',
  },
  { tag: [tags.string, tags.special(tags.string), tags.regexp], color: '#13653E' },
  { tag: [tags.number, tags.bool, tags.null, tags.atom], color: '#B91C28' },
  { tag: [tags.comment, tags.lineComment, tags.blockComment], color: '#64748B', fontStyle: 'italic' },
  { tag: [tags.function(tags.variableName), tags.function(tags.propertyName)], color: '#1D4ED8' },
  { tag: [tags.definition(tags.variableName), tags.variableName, tags.propertyName], color: '#0F1E33' },
  { tag: [tags.operator, tags.punctuation, tags.bracket], color: '#475A73' },
])

const darkHighlight = HighlightStyle.define([
  {
    tag: [
      tags.keyword,
      tags.controlKeyword,
      tags.operatorKeyword,
      tags.definitionKeyword,
      tags.moduleKeyword,
    ],
    color: '#7CB2F5',
    fontWeight: '600',
  },
  { tag: [tags.string, tags.special(tags.string), tags.regexp], color: '#6EE7B7' },
  { tag: [tags.number, tags.bool, tags.null, tags.atom], color: '#F6747D' },
  { tag: [tags.comment, tags.lineComment, tags.blockComment], color: '#7C8FA6', fontStyle: 'italic' },
  { tag: [tags.function(tags.variableName), tags.function(tags.propertyName)], color: '#FCD34D' },
  { tag: [tags.definition(tags.variableName), tags.variableName, tags.propertyName], color: '#EDF2F8' },
  { tag: [tags.operator, tags.punctuation, tags.bracket], color: '#95A8C0' },
])

export interface CodeEditorProps {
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
  const ariaLabelCompartment = useMemo(() => new Compartment(), [])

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
          ariaLabelCompartment.of(
            EditorView.contentAttributes.of({
              'aria-label': t.editorLabel,
            }),
          ),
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
      effects: ariaLabelCompartment.reconfigure(
        EditorView.contentAttributes.of({
          'aria-label': t.editorLabel,
        }),
      ),
    })
  }, [ariaLabelCompartment, t.editorLabel])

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
      className="flex min-w-0 min-h-0 flex-1 flex-col bg-[var(--ground)] lg:h-full"
    >
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--subbar)] px-3 py-1.5 sm:px-4 lg:min-h-[53px]">
        <h2
          id="editor-heading"
          className="m-0 text-xs font-semibold tracking-tight text-[var(--text)]"
        >
          {t.sourcePaneTitle}
        </h2>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            id="btn-paste-code"
            onClick={onPasteButton}
            className="inline-flex min-h-[44px] sm:min-h-[30px] items-center rounded-[3px] border border-[var(--border-strong)] bg-[var(--ground)] px-2.5 text-xs font-medium text-[var(--text)] transition-colors hover:bg-[var(--pane-alt)]"
          >
            {t.pasteBtn}
          </button>

          <button
            type="button"
            id="btn-format-code"
            onClick={onFormat}
            disabled={!canFormat}
            className="inline-flex min-h-[44px] sm:min-h-[30px] items-center rounded-[3px] border border-[var(--border-strong)] bg-[var(--ground)] px-2.5 text-xs font-medium text-[var(--text)] transition-colors hover:bg-[var(--pane-alt)] disabled:opacity-45 disabled:hover:bg-[var(--ground)]"
          >
            {t.formatBtn}
          </button>

          <button
            type="button"
            id="btn-run-code"
            onClick={onRunCode}
            disabled={!canRun}
            className="inline-flex min-h-[44px] sm:min-h-[30px] items-center gap-1.5 rounded-[3px] border border-[var(--border-strong)] bg-[var(--ground)] px-2.5 text-xs font-semibold text-[var(--accent-text)] transition-colors hover:bg-[var(--pane-alt)] disabled:opacity-45 disabled:hover:bg-[var(--ground)]"
          >
            <PlayIcon className="h-3.5 w-3.5 shrink-0" />
            <span>{t.runBtn}</span>
          </button>

          <button
            type="button"
            id="btn-clear-code"
            onClick={onClear}
            disabled={!value}
            className="inline-flex min-h-[44px] sm:min-h-[30px] items-center rounded-[3px] border border-[var(--border-strong)] bg-[var(--ground)] px-2.5 text-xs font-medium text-[var(--muted)] transition-colors hover:bg-[var(--pane-alt)] hover:text-[var(--text)] disabled:opacity-45 disabled:hover:bg-[var(--ground)] disabled:hover:text-[var(--muted)]"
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
          className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--navy-tint)] px-3 py-2 text-xs text-[var(--navy-tint-text)] sm:px-4"
        >
          <span className="font-medium">{t.reverseBannerText}</span>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              id="btn-reverse-decode"
              onClick={onReverseDecode}
              className="inline-flex min-h-[44px] sm:min-h-[30px] items-center rounded-[3px] bg-[var(--accent)] px-2.5 text-xs font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)]"
            >
              {t.reverseDecodeBtn}
            </button>
            <button
              type="button"
              id="btn-reverse-ignore"
              onClick={onDismissReverse}
              className="inline-flex min-h-[44px] sm:min-h-[30px] items-center rounded-[3px] border border-[var(--border-strong)] bg-[var(--ground)] px-2.5 text-xs font-medium text-[var(--text)] transition-colors hover:bg-[var(--pane-alt)]"
            >
              {t.reverseIgnoreBtn}
            </button>
          </div>
        </div>
      )}

      {pasteFeedback && (
        <div
          role="alert"
          className="flex shrink-0 items-center gap-2 border-b border-[var(--border)] bg-[var(--status-warn-bg)] px-3 py-2 text-xs font-medium text-[var(--status-warn)] sm:px-4"
        >
          <AlertIcon className="h-4 w-4 shrink-0" />
          <span>{pasteFeedback}</span>
        </div>
      )}

      <div
        ref={containerRef}
        id="code-editor"
        className="bmk-cm-wrapper min-w-0 min-h-0 flex-1 overflow-hidden"
      />

      {runFeedback && (
        <div
          id="run-feedback-banner"
          role={runFeedback.kind === 'error' ? 'alert' : 'status'}
          className={`flex shrink-0 items-center justify-between gap-2 border-t border-[var(--border)] px-3 py-2 text-xs font-medium sm:px-4 ${
            runFeedback.kind === 'error'
              ? 'bg-[var(--status-err-bg)] text-[var(--status-err)]'
              : 'bg-[var(--status-ok-bg)] text-[var(--status-ok)]'
          }`}
        >
          <span className="font-mono break-words">{runFeedback.message}</span>
          <button
            type="button"
            onClick={onDismissRunFeedback}
            className="inline-flex min-h-[44px] sm:min-h-[26px] shrink-0 items-center rounded-[3px] px-2 text-xs font-medium underline underline-offset-2 text-current"
          >
            {t.dismiss}
          </button>
        </div>
      )}
    </section>
  )
}
