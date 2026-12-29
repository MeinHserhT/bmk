import type { BookmarkletFavicon } from '../core/types'
import type { Translations } from '../i18n/translations'
import { BookmarkletLink } from './BookmarkletLink'
import { CheckIcon, CopyIcon, DownloadIcon, GlobeIcon, GripIcon } from './Icons'

interface BookmarkletBarProps {
  title: string
  bookmarkletUrl: string
  favicon: BookmarkletFavicon | null
  faviconPickerOpen: boolean
  isEmpty: boolean
  hasError: boolean
  copied: boolean
  t: Translations
  onTitleChange: (next: string) => void
  onToggleFaviconPicker: () => void
  onCopyUrl: () => void
  onDownloadBookmarksHtml: () => void
}

export function BookmarkletBar({
  title,
  bookmarkletUrl,
  favicon,
  faviconPickerOpen,
  isEmpty,
  hasError,
  copied,
  t,
  onTitleChange,
  onToggleFaviconPicker,
  onCopyUrl,
  onDownloadBookmarksHtml,
}: BookmarkletBarProps) {
  const isReady = Boolean(bookmarkletUrl) && !hasError && !isEmpty
  const displayLabel = title.trim() || 'Bookmarklet'

  return (
    <section
      aria-label={t.titleLabel}
      className="flex shrink-0 items-center border-b border-[var(--border)] bg-[var(--ground)] px-4 py-2 lg:min-h-[53px]"
    >
      <div className="flex w-full flex-wrap items-center gap-2">
        <button
          type="button"
          id="btn-favicon-picker"
          aria-expanded={faviconPickerOpen}
          aria-controls="favicon-picker-dialog"
          aria-label={t.faviconPickerBtn}
          title={t.faviconPickerBtn}
          onClick={onToggleFaviconPicker}
          className="inline-flex min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] shrink-0 items-center justify-center rounded-[3px] border transition-colors"
          style={{
            backgroundColor: faviconPickerOpen
              ? 'var(--navy-tint)'
              : favicon
                ? 'var(--ground)'
                : 'var(--pane-alt)',
            borderColor: faviconPickerOpen ? 'var(--accent)' : 'var(--border-strong)',
            color: faviconPickerOpen ? 'var(--navy-tint-text)' : 'var(--muted)',
          }}
        >
          {favicon ? (
            <img
              id="bookmarklet-bar-favicon"
              src={favicon.dataUrl}
              width={18}
              height={18}
              alt=""
              className="h-[18px] w-[18px] object-contain"
            />
          ) : (
            <GlobeIcon className="h-4 w-4" />
          )}
        </button>

        <label htmlFor="bmk-title-input" className="sr-only">
          {t.titleLabel}
        </label>
        <input
          id="bmk-title-input"
          type="text"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder={t.titlePlaceholder}
          className="min-h-[44px] sm:min-h-[36px] min-w-[110px] flex-1 max-w-[200px] rounded-[3px] border border-[var(--border-strong)] bg-[var(--pane-alt)] px-2.5 text-xs font-medium text-[var(--text)] placeholder:text-[var(--muted)]"
        />

        {isReady ? (
          <BookmarkletLink
            id="draggable-bookmarklet"
            href={bookmarkletUrl}
            title={t.dragTitleHint}
            className="bmk-drag-tag inline-flex min-h-[44px] sm:min-h-[36px] max-w-[200px] items-center gap-1.5 rounded-[4px] px-3 text-xs font-semibold no-underline"
          >
            <GripIcon className="h-3.5 w-3.5 shrink-0" />
            {favicon && (
              <img
                src={favicon.dataUrl}
                width={16}
                height={16}
                alt=""
                className="h-4 w-4 shrink-0 rounded-[2px] object-contain"
                style={{
                  outline: '1px solid color-mix(in srgb, var(--accent-ink) 55%, transparent)',
                }}
              />
            )}
            <span className="truncate">{displayLabel}</span>
          </BookmarkletLink>
        ) : (
          <span
            id="draggable-bookmarklet-disabled"
            aria-disabled="true"
            className="inline-flex min-h-[44px] sm:min-h-[36px] max-w-[200px] items-center gap-1.5 rounded-[4px] border border-[var(--border-strong)] bg-[var(--subbar)] px-3 text-xs font-semibold text-[var(--muted)] opacity-60"
          >
            <GripIcon className="h-3.5 w-3.5 shrink-0" />
            {favicon && (
              <img
                src={favicon.dataUrl}
                width={16}
                height={16}
                alt=""
                className="h-4 w-4 shrink-0 rounded-[2px] object-contain"
              />
            )}
            <span className="truncate">{displayLabel}</span>
          </span>
        )}

        <button
          type="button"
          id="btn-copy-bookmarklet"
          onClick={onCopyUrl}
          disabled={!isReady}
          className="inline-flex min-h-[44px] sm:min-h-[36px] items-center gap-1.5 rounded-[3px] border px-2.5 text-xs font-semibold transition-colors disabled:opacity-45"
          style={{
            backgroundColor: copied ? 'var(--status-ok-bg)' : 'var(--ground)',
            borderColor: copied ? 'var(--status-ok)' : 'var(--border-strong)',
            color: copied ? 'var(--status-ok)' : 'var(--text)',
          }}
        >
          {copied ? (
            <CheckIcon className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <CopyIcon className="h-3.5 w-3.5 shrink-0" />
          )}
          <span>{copied ? t.copiedBtn : t.copyUrlBtn}</span>
        </button>

        <button
          type="button"
          id="btn-download-bookmarks"
          onClick={onDownloadBookmarksHtml}
          disabled={!isReady}
          aria-label={t.downloadBookmarksHtmlBtn}
          title={t.downloadBookmarksHtmlBtn}
          className="inline-flex min-h-[44px] sm:min-h-[36px] items-center gap-1 rounded-[3px] border px-2.5 text-xs font-semibold transition-colors disabled:opacity-45"
          style={{
            backgroundColor: favicon && isReady ? 'var(--navy-tint)' : 'var(--ground)',
            borderColor: favicon && isReady ? 'var(--navy-tint-text)' : 'var(--border-strong)',
            color: favicon && isReady ? 'var(--navy-tint-text)' : 'var(--text)',
          }}
        >
          <DownloadIcon className="h-3.5 w-3.5 shrink-0" />
          <span className="font-mono">{t.downloadBookmarksShortBtn}</span>
        </button>
      </div>
    </section>
  )
}
