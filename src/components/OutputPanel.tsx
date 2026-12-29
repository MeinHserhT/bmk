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
      className="flex min-h-0 min-w-0 flex-1 flex-col bg-[var(--pane-alt)]"
    >
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-1.5 border-b border-[var(--border)] bg-[var(--ground)] px-3 py-1.5">
        <div role="tablist" aria-label="Output format" className="flex flex-wrap items-center gap-1.5">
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
                className={`inline-flex min-h-[44px] sm:min-h-[34px] items-center rounded-[3px] border px-2.5 font-mono text-xs transition-colors active:translate-y-px ${
                  selected
                    ? 'border-[var(--navy-tint-text)] bg-[var(--navy-tint)] font-semibold text-[var(--navy-tint-text)] shadow-[inset_0_-2px_0_0_var(--accent)]'
                    : 'border-[var(--border-strong)] bg-[var(--ground)] font-medium text-[var(--text)] hover:border-[var(--navy-tint-text)] hover:bg-[var(--subbar)] active:bg-[var(--navy-tint)]'
                }`}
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
              className="inline-flex min-h-[44px] sm:min-h-[34px] items-center gap-1.5 rounded-[3px] border border-[var(--border-strong)] bg-[var(--ground)] px-2.5 text-xs font-medium text-[var(--text)] transition-colors hover:bg-[var(--subbar)] disabled:opacity-45"
            >
              <DownloadIcon className="h-3.5 w-3.5 shrink-0" />
              <span>{t.downloadMinJsBtn}</span>
            </button>
          )}

          {activeTab === 'bookmarks' && (
            <button
              type="button"
              id="btn-download-bookmarks-html"
              onClick={onDownloadBookmarksHtml}
              disabled={!canAct}
              className="inline-flex min-h-[44px] sm:min-h-[34px] items-center gap-1.5 rounded-[3px] border border-[var(--navy-tint-text)] bg-[var(--navy-tint)] px-2.5 text-xs font-semibold text-[var(--navy-tint-text)] transition-colors disabled:opacity-45"
            >
              <DownloadIcon className="h-3.5 w-3.5 shrink-0" />
              <span>{t.downloadBookmarksHtmlBtn}</span>
            </button>
          )}

          <button
            type="button"
            id="btn-copy-output"
            onClick={() => onCopy(activeTab, currentOutput)}
            disabled={!canAct}
            className="inline-flex min-h-[44px] sm:min-h-[34px] items-center gap-1.5 rounded-[3px] border px-2.5 text-xs font-semibold transition-colors disabled:opacity-45"
            style={{
              backgroundColor: copiedTab === activeTab ? 'var(--status-ok-bg)' : 'var(--ground)',
              borderColor: copiedTab === activeTab ? 'var(--status-ok)' : 'var(--border-strong)',
              color: copiedTab === activeTab ? 'var(--status-ok)' : 'var(--text)',
            }}
          >
            {copiedTab === activeTab ? (
              <CheckIcon className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <CopyIcon className="h-3.5 w-3.5 shrink-0" />
            )}
            <span>{copiedTab === activeTab ? t.copiedBtn : t.copyBtn}</span>
          </button>
        </div>
      </div>

      <div
        id={`panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`tab-${activeTab}`}
        className="flex min-h-[200px] min-w-0 flex-1 flex-col p-4"
      >
        {isEmpty ? (
          <div
            id="output-empty-state"
            className="flex flex-col items-start rounded-[3px] border border-dashed border-[var(--border-strong)] bg-[var(--ground)] p-5"
          >
            <p className="m-0 text-sm font-semibold text-[var(--text)]">{t.emptyTitle}</p>
            <p className="mt-1 mb-3 text-xs text-[var(--muted)]">{t.emptyBody}</p>
            <button
              type="button"
              id="btn-load-starter"
              onClick={onLoadStarter}
              className="inline-flex min-h-[44px] sm:min-h-[36px] items-center rounded-[3px] bg-[var(--accent)] px-3.5 text-xs font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)]"
            >
              {t.emptyAction}
            </button>
          </div>
        ) : error ? (
          <div
            id="output-error-state"
            role="alert"
            className="flex flex-col rounded-[3px] border p-4"
            style={{
              backgroundColor: 'var(--status-err-bg)',
              borderColor: 'var(--status-err)',
              color: 'var(--status-err)',
            }}
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="bmk-stamp">{t.stampError}</span>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                <AlertIcon className="h-3.5 w-3.5 shrink-0" />
                {t.errorTitle}
              </span>
            </div>
            <p className="mt-2 mb-0 font-mono text-xs leading-relaxed break-words">
              {t.lineColLabel(error.line, error.col)}: {error.message}
            </p>
          </div>
        ) : isCompiling && !currentOutput ? (
          <div
            id="output-loading-state"
            role="status"
            className="flex items-center rounded-[3px] border border-[var(--border)] bg-[var(--ground)] px-4 py-3 font-mono text-xs text-[var(--muted)]"
          >
            {t.loadingBody}
          </div>
        ) : (
          <>
            <textarea
              id="output-code-textarea"
              aria-label={tabLabels[activeTab]}
              readOnly
              value={currentOutput}
              onFocus={(e) => e.currentTarget.select()}
              className="min-h-[160px] w-full flex-1 resize-none rounded-[3px] border border-[var(--border)] bg-[var(--ground)] p-3 font-mono text-xs leading-relaxed break-all text-[var(--text)]"
            />

            {activeTab === 'bookmarks' && (
              <div
                id="bookmarks-import-guide"
                className="mt-3 shrink-0 rounded-[3px] border border-[var(--border)] bg-[var(--ground)] px-3 py-2 text-xs leading-relaxed text-[var(--muted)]"
              >
                <p className="m-0 font-semibold text-[var(--text)]">
                  {t.bookmarksImportHelpTitle}
                </p>
                <ul className="mt-1 mb-0 list-disc space-y-0.5 pl-4">
                  <li>{t.bookmarksImportChrome}</li>
                  <li>{t.bookmarksImportFirefox}</li>
                </ul>
                <p className="mt-1.5 mb-0 text-[11px] text-[var(--muted)]">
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
