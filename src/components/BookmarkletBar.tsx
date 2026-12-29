import type { Translations } from '../i18n/translations'
import { BookmarkletLink } from './BookmarkletLink'
import { CheckIcon, CopyIcon, GripIcon } from './Icons'

interface BookmarkletBarProps {
  title: string
  bookmarkletUrl: string
  isEmpty: boolean
  hasError: boolean
  copied: boolean
  t: Translations
  onTitleChange: (next: string) => void
  onCopyUrl: () => void
}

export function BookmarkletBar({
  title,
  bookmarkletUrl,
  isEmpty,
  hasError,
  copied,
  t,
  onTitleChange,
  onCopyUrl,
}: BookmarkletBarProps) {
  const isReady = Boolean(bookmarkletUrl) && !hasError && !isEmpty
  const displayLabel = title.trim() || 'Bookmarklet'

  return (
    <section
      aria-label={t.titleLabel}
      className="flex shrink-0 items-center border-b border-[var(--border)] bg-[var(--ground)] px-4 py-2 lg:min-h-[53px]"
    >
      <div className="flex w-full flex-wrap items-center gap-2">
        <label htmlFor="bmk-title-input" className="sr-only">
          {t.titleLabel}
        </label>
        <input
          id="bmk-title-input"
          type="text"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder={t.titlePlaceholder}
          className="min-h-[44px] sm:min-h-[36px] min-w-[140px] flex-1 max-w-[220px] rounded-[3px] border border-[var(--border-strong)] bg-[var(--pane-alt)] px-2.5 text-xs font-medium text-[var(--text)] placeholder:text-[var(--muted)]"
        />

        {isReady ? (
          <BookmarkletLink
            id="draggable-bookmarklet"
            href={bookmarkletUrl}
            title={t.dragTitleHint}
            className="bmk-drag-tag inline-flex min-h-[44px] sm:min-h-[36px] max-w-[220px] items-center gap-1.5 rounded-[4px] px-3.5 text-xs font-semibold no-underline"
          >
            <GripIcon className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{displayLabel}</span>
          </BookmarkletLink>
        ) : (
          <span
            id="draggable-bookmarklet-disabled"
            aria-disabled="true"
            className="inline-flex min-h-[44px] sm:min-h-[36px] max-w-[220px] items-center gap-1.5 rounded-[4px] border border-[var(--border-strong)] bg-[var(--subbar)] px-3.5 text-xs font-semibold text-[var(--muted)] opacity-60"
          >
            <GripIcon className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{displayLabel}</span>
          </span>
        )}

        <button
          type="button"
          id="btn-copy-bookmarklet"
          onClick={onCopyUrl}
          disabled={!isReady}
          className="inline-flex min-h-[44px] sm:min-h-[36px] items-center gap-1.5 rounded-[3px] border px-3 text-xs font-semibold transition-colors disabled:opacity-45"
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
      </div>
    </section>
  )
}
