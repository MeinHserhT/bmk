import { useRef } from 'react'
import type { KeyboardEvent } from 'react'
import type { CompileError, OutputTab } from '../core/types'
import type { Translations } from '../i18n/translations'
import { AlertIcon, CheckIcon, CopyIcon, DownloadIcon } from './Icons'

interface OutputPanelProps {
  activeTab: OutputTab
  bookmarkletUrl: string
  minifiedJs: string
  htmlSnippet: string
  bookmarksHtml: string
  isEmpty: boolean
  isCompiling: boolean
  error?: CompileError
  copiedTab: OutputTab | null
  t: Translations
  onTabChange: (tab: OutputTab) => void
  onCopy: (tab: OutputTab, value: string) => void
  onDownloadMinJs: () => void
  onDownloadBookmarksHtml: () => void
  onLoadStarter: () => void
}

const TABS: OutputTab[] = ['bookmarklet', 'minified', 'html', 'bookmarks']

export function OutputPanel({
  activeTab,
  bookmarkletUrl,
  minifiedJs,
  htmlSnippet,
  bookmarksHtml,
  isEmpty,
  isCompiling,
  error,
  copiedTab,
  t,
  onTabChange,
  onCopy,
  onDownloadMinJs,
  onDownloadBookmarksHtml,
  onLoadStarter,
}: OutputPanelProps) {
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  const tabLabels: Record<OutputTab, string> = {
    bookmarklet: t.tabBookmarklet,
    minified: t.tabMinified,
    html: t.tabHtml,
    bookmarks: t.tabBookmarksHtml,
  }

  const currentOutput =
    activeTab === 'bookmarklet'
      ? bookmarkletUrl
      : activeTab === 'minified'
        ? minifiedJs
        : activeTab === 'html'
          ? htmlSnippet
          : bookmarksHtml

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null
    if (e.key === 'ArrowRight') nextIndex = (index + 1) % TABS.length
    else if (e.key === 'ArrowLeft') nextIndex = (index - 1 + TABS.length) % TABS.length
    else if (e.key === 'Home') nextIndex = 0
    else if (e.key === 'End') nextIndex = TABS.length - 1

    if (nextIndex !== null) {
      e.preventDefault()
      onTabChange(TABS[nextIndex])
      tabRefs.current[nextIndex]?.focus()
    }
  }

  const canAct = !isEmpty && !error && Boolean(currentOutput)

  return (
    <section
      aria-label="Compiled output"
      className="flex min-w-0 flex-1 flex-col rounded-[10px] border"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-default)',
        boxShadow: 'var(--shadow-panel)',
      }}
    >
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b px-3 py-2"
        style={{
          backgroundColor: 'var(--bg-subtle)',
          borderColor: 'var(--border-default)',
          borderTopLeftRadius: '9px',
          borderTopRightRadius: '9px',
        }}
      >
        <div role="tablist" aria-label="Output format" className="flex flex-wrap items-center gap-1">
          {TABS.map((tab, idx) => {
            const selected = activeTab === tab
            return (
              <button
                key={tab}
                ref={(el) => {
                  tabRefs.current[idx] = el
                }}
                type="button"
                role="tab"
                id={`tab-${tab}`}
                aria-selected={selected}
                aria-controls={`panel-${tab}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => onTabChange(tab)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className="inline-flex min-h-[44px] sm:min-h-[36px] items-center rounded-[6px] border px-2.5 font-mono text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: selected ? 'var(--bg-surface)' : 'transparent',
                  borderColor: selected ? 'var(--border-strong)' : 'transparent',
                  color: selected ? 'var(--accent-text)' : 'var(--text-secondary)',
                }}
              >
                {tabLabels[tab]}
              </button>
            )
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {activeTab === 'minified' && (
            <button
              type="button"
              id="btn-download-minjs"
              onClick={onDownloadMinJs}
              disabled={!canAct}
              className="inline-flex min-h-[44px] sm:min-h-[36px] items-center gap-1.5 rounded-[6px] border px-3 text-xs font-medium disabled:opacity-45"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            >
              <DownloadIcon className="h-3.5 w-3.5" />
              <span>{t.downloadMinJsBtn}</span>
            </button>
          )}

          {activeTab === 'bookmarks' && (
            <button
              type="button"
              id="btn-download-bookmarks-html"
              onClick={onDownloadBookmarksHtml}
              disabled={!canAct}
              className="inline-flex min-h-[44px] sm:min-h-[36px] items-center gap-1.5 rounded-[6px] border px-3 text-xs font-medium disabled:opacity-45"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            >
              <DownloadIcon className="h-3.5 w-3.5" />
              <span>{t.downloadBookmarksHtmlBtn}</span>
            </button>
          )}

          <button
            type="button"
            id="btn-copy-output"
            onClick={() => onCopy(activeTab, currentOutput)}
            disabled={!canAct}
            className="inline-flex min-h-[44px] sm:min-h-[36px] items-center gap-1.5 rounded-[6px] border px-3 text-xs font-semibold disabled:opacity-45"
            style={{
              backgroundColor:
                copiedTab === activeTab ? 'var(--status-success-bg)' : 'var(--bg-surface)',
              borderColor:
                copiedTab === activeTab ? 'var(--status-success)' : 'var(--border-strong)',
              color: copiedTab === activeTab ? 'var(--status-success)' : 'var(--text-primary)',
            }}
          >
            {copiedTab === activeTab ? (
              <CheckIcon className="h-3.5 w-3.5" />
            ) : (
              <CopyIcon className="h-3.5 w-3.5" />
            )}
            <span>{copiedTab === activeTab ? t.copiedBtn : t.copyOutputBtn}</span>
          </button>
        </div>
      </div>

      <div
        role="tabpanel"
        id={`panel-${activeTab}`}
        aria-labelledby={`tab-${activeTab}`}
        className="flex min-h-[190px] min-w-0 flex-1 flex-col p-4"
      >
        {isEmpty ? (
          <div
            id="output-empty-state"
            className="flex flex-1 flex-col items-start justify-center gap-2.5 rounded-[6px] border border-dashed p-5"
            style={{
              borderColor: 'var(--border-strong)',
              backgroundColor: 'var(--bg-canvas)',
            }}
          >
            <p className="m-0 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              {t.emptyOutputTitle}
            </p>
            <p className="m-0 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {t.emptyOutputBody}
            </p>
            <button
              type="button"
              id="btn-load-starter"
              onClick={onLoadStarter}
              className="mt-1 inline-flex min-h-[44px] items-center rounded-[6px] px-3.5 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-ink)',
              }}
            >
              {t.emptyOutputAction}
            </button>
          </div>
        ) : error ? (
          <div
            id="output-error-state"
            role="alert"
            className="flex flex-1 flex-col justify-center gap-2 rounded-[6px] border p-4"
            style={{
              backgroundColor: 'var(--status-error-bg)',
              borderColor: 'var(--status-error)',
              color: 'var(--status-error)',
            }}
          >
            <div className="flex items-center gap-2 text-sm font-semibold">
              <AlertIcon className="h-4 w-4 shrink-0" />
              <span>{t.syntaxErrorTitle}</span>
            </div>
            <p className="m-0 font-mono text-xs font-semibold">
              {t.lineColLabel(error.line, error.col)}: {error.message}
            </p>
            <p className="m-0 text-xs" style={{ color: 'var(--text-primary)' }}>
              {t.syntaxErrorHint}
            </p>
          </div>
        ) : isCompiling && !currentOutput ? (
          <div
            id="output-loading-state"
            role="status"
            className="flex flex-1 items-center justify-center rounded-[6px] border p-5 text-xs font-medium"
            style={{
              borderColor: 'var(--border-default)',
              backgroundColor: 'var(--bg-canvas)',
              color: 'var(--text-secondary)',
            }}
          >
            {t.loadingOutputBody}
          </div>
        ) : (
          <>
            <textarea
              id="output-code-textarea"
              aria-label={tabLabels[activeTab]}
              readOnly
              value={currentOutput}
              onFocus={(e) => e.currentTarget.select()}
              className="min-h-[168px] w-full flex-1 resize-y rounded-[6px] border p-3 font-mono text-xs leading-relaxed break-all"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-default)',
                color: 'var(--text-primary)',
              }}
            />

            {activeTab === 'bookmarks' && (
              <div
                id="bookmarks-import-guide"
                className="mt-3 rounded-[6px] border p-3 text-xs leading-relaxed"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-default)',
                  color: 'var(--text-secondary)',
                }}
              >
                <p className="m-0 font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {t.bookmarksImportHelpTitle}
                </p>
                <ul className="mt-1.5 mb-0 list-disc space-y-1 pl-4">
                  <li>{t.bookmarksImportChrome}</li>
                  <li>{t.bookmarksImportFirefox}</li>
                </ul>
                <p className="mt-2 mb-0" style={{ color: 'var(--text-secondary)' }}>
                  {t.bookmarksImportCaveat}
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  )
}
