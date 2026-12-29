import type { BookmarkletFavicon, Language } from '../core/types'
import type { Translations } from '../i18n/translations'
import { BookmarkletLink } from './BookmarkletLink'
import { FaviconPicker } from './FaviconPicker'
import { CheckIcon, CopyIcon, DownloadIcon, GlobeIcon, GripIcon } from './Icons'

interface BookmarkletCardProps {
  title: string
  bookmarkletUrl: string
  favicon: BookmarkletFavicon | null
  lang: Language
  isEmpty: boolean
  hasError: boolean
  copied: boolean
  t: Translations
  onTitleChange: (next: string) => void
  onFaviconChange: (next: BookmarkletFavicon | null) => void
  onCopyUrl: () => void
  onDownloadBookmarksHtml: () => void
}

export function BookmarkletCard({
  title,
  bookmarkletUrl,
  favicon,
  lang,
  isEmpty,
  hasError,
  copied,
  t,
  onTitleChange,
  onFaviconChange,
  onCopyUrl,
  onDownloadBookmarksHtml,
}: BookmarkletCardProps) {
  const isReady = Boolean(bookmarkletUrl) && !hasError && !isEmpty
  const displayLabel = title.trim() || 'Bookmarklet'

  return (
    <section
      aria-labelledby="bmk-title-label"
      className="rounded-[10px] border p-4"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-default)',
        boxShadow: 'var(--shadow-panel)',
      }}
    >
      <div className="mb-3">
        <label
          id="bmk-title-label"
          htmlFor="bmk-title-input"
          className="mb-1.5 block text-xs font-semibold"
          style={{ color: 'var(--text-secondary)' }}
        >
          {t.titleLabel}
        </label>
        <input
          id="bmk-title-input"
          type="text"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder={t.titlePlaceholder}
          className="min-h-[44px] w-full rounded-[6px] border px-3 py-2 text-sm font-medium"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--border-strong)',
            color: 'var(--text-primary)',
          }}
        />
      </div>

      <FaviconPicker
        title={title}
        favicon={favicon}
        lang={lang}
        t={t}
        onChange={onFaviconChange}
      />

      <div className="flex flex-wrap items-center gap-2">
        {isReady ? (
          <BookmarkletLink
            id="draggable-bookmarklet"
            href={bookmarkletUrl}
            title={t.dragHint}
            className="bmk-drag-pill inline-flex min-h-[44px] max-w-full items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold no-underline"
          >
            <span
              className="inline-flex min-w-0 items-center gap-2"
              style={{ color: 'var(--accent-ink)' }}
            >
              <GripIcon className="h-4 w-4 shrink-0" />
              {favicon && (
                <img
                  src={favicon.dataUrl}
                  width={16}
                  height={16}
                  alt=""
                  className="h-4 w-4 shrink-0 rounded-[3px] object-contain"
                />
              )}
              <span className="truncate max-w-[200px] sm:max-w-[240px]">{displayLabel}</span>
            </span>
          </BookmarkletLink>
        ) : (
          <span
            id="draggable-bookmarklet-disabled"
            aria-disabled="true"
            className="inline-flex min-h-[44px] max-w-full items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold opacity-60"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-secondary)',
            }}
          >
            <GripIcon className="h-4 w-4 shrink-0" />
            {favicon && (
              <img
                src={favicon.dataUrl}
                width={16}
                height={16}
                alt=""
                className="h-4 w-4 shrink-0 rounded-[3px] object-contain"
              />
            )}
            <span className="truncate max-w-[200px]">{displayLabel}</span>
          </span>
        )}

        <button
          type="button"
          id="btn-copy-bookmarklet"
          onClick={onCopyUrl}
          disabled={!isReady}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[6px] border px-3.5 text-sm font-medium transition-colors disabled:opacity-45"
          style={{
            backgroundColor: copied ? 'var(--status-success-bg)' : 'var(--bg-canvas)',
            borderColor: copied ? 'var(--status-success)' : 'var(--border-strong)',
            color: copied ? 'var(--status-success)' : 'var(--text-primary)',
          }}
        >
          {copied ? <CheckIcon /> : <CopyIcon />}
          <span>{copied ? t.copiedBtn : t.copyBookmarkletBtn}</span>
        </button>

        <button
          type="button"
          id="btn-download-bookmarks-card"
          onClick={onDownloadBookmarksHtml}
          disabled={!isReady}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[6px] border px-3.5 text-sm font-medium transition-colors disabled:opacity-45"
          style={{
            backgroundColor: favicon && isReady ? 'var(--accent-tint)' : 'var(--bg-canvas)',
            borderColor: favicon && isReady ? 'var(--accent)' : 'var(--border-strong)',
            color: favicon && isReady ? 'var(--accent-tint-text)' : 'var(--text-primary)',
          }}
        >
          <DownloadIcon />
          <span>{t.downloadBookmarksHtmlBtn}</span>
        </button>
      </div>

      {isReady && (
        <div
          id="bookmarks-bar-preview"
          className="mt-3 rounded-[6px] border px-3 py-2"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--border-default)',
          }}
        >
          <span
            className="mb-1.5 block text-[11px] font-medium"
            style={{ color: 'var(--text-secondary)' }}
          >
            {t.faviconPreviewLabel}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <div
              className="inline-flex max-w-full items-center gap-1.5 rounded-[4px] border px-2 py-1 text-xs font-medium"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-default)',
                color: 'var(--text-primary)',
              }}
            >
              {favicon ? (
                <img
                  src={favicon.dataUrl}
                  width={16}
                  height={16}
                  alt=""
                  className="h-4 w-4 shrink-0 object-contain"
                />
              ) : (
                <GlobeIcon className="h-4 w-4 shrink-0" />
              )}
              <span className="truncate max-w-[180px]">{displayLabel}</span>
            </div>

            <div className="inline-flex items-center gap-1.5">
              <div
                className="inline-flex h-7 w-7 items-center justify-center rounded-[4px] border"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-default)',
                  color: 'var(--text-secondary)',
                }}
              >
                {favicon ? (
                  <img
                    src={favicon.dataUrl}
                    width={16}
                    height={16}
                    alt=""
                    className="h-4 w-4 object-contain"
                  />
                ) : (
                  <GlobeIcon className="h-4 w-4" />
                )}
              </div>
              <span className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                {t.faviconPreviewIconOnly}
              </span>
            </div>
          </div>
        </div>
      )}

      <p
        className="mt-2.5 mb-0 text-xs leading-relaxed"
        style={{
          color: hasError ? 'var(--status-error)' : 'var(--text-secondary)',
        }}
      >
        {hasError
          ? t.dragErrorHint
          : isEmpty
            ? t.dragEmptyHint
            : favicon
              ? t.dragWithIconHint
              : t.dragHint}
      </p>
    </section>
  )
}
