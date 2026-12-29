import type { Language, ThemeMode } from '../core/types'
import type { Translations } from '../i18n/translations'
import { CheckIcon, ListIcon, MoonIcon, ShareIcon, SunIcon } from './Icons'

export interface HeaderProps {
  t: Translations
  lang: Language
  theme: ThemeMode
  exampleCount: number
  drawerOpen: boolean
  shareStatus: 'idle' | 'copied' | 'too-long'
  canShare: boolean
  onToggleDrawer: () => void
  onToggleLang: () => void
  onToggleTheme: () => void
  onShare: () => void
}

export function Header({
  t,
  lang,
  theme,
  exampleCount,
  drawerOpen,
  shareStatus,
  canShare,
  onToggleDrawer,
  onToggleLang,
  onToggleTheme,
  onShare,
}: HeaderProps) {
  const isCopied = shareStatus === 'copied'

  return (
    <header className="sticky top-0 z-30 shrink-0 border-b border-[var(--shell-border)] bg-[var(--shell-bg)] text-[var(--shell-text)]">
      <div className="flex min-h-[48px] w-full items-center justify-between gap-2 px-2.5 py-1 sm:px-4">
        <div className="flex min-w-0 items-center">
          <h1 className="m-0 flex min-w-0 items-center gap-2.5 text-base font-semibold tracking-tight">
            <span className="inline-flex shrink-0 items-center rounded-[3px] border border-[var(--shell-border)] bg-[var(--shell-hover)] px-2 py-0.5 font-mono text-sm font-semibold tracking-tight text-[var(--shell-text)]">
              bmk
            </span>
            <span className="hidden truncate text-xs font-normal text-[var(--shell-muted)] sm:inline">
              {t.brandTagline}
            </span>
          </h1>
        </div>

        <nav aria-label="Primary" className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          <button
            type="button"
            id="btn-examples-drawer"
            aria-expanded={drawerOpen}
            aria-controls="examples-drawer"
            onClick={onToggleDrawer}
            className={`inline-flex min-h-[44px] sm:min-h-[34px] items-center gap-1.5 rounded-[3px] border px-2 sm:px-2.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-[var(--shell-text)] ${
              drawerOpen
                ? 'border-[var(--navy-tint-text)] bg-[var(--navy-tint)] text-[var(--navy-tint-text)] font-semibold'
                : 'border-[var(--shell-border)] bg-transparent text-[var(--shell-text)] hover:bg-[var(--shell-hover)]'
            }`}
          >
            <ListIcon className="h-3.5 w-3.5 shrink-0" />
            <span>{t.examplesBtn}</span>
            <span
              className={`font-mono text-[11px] tabular-nums ${
                drawerOpen ? 'text-current' : 'text-[var(--shell-muted)]'
              }`}
            >
              ({exampleCount})
            </span>
          </button>

          <button
            type="button"
            id="btn-share-link"
            onClick={onShare}
            disabled={!canShare}
            className={`inline-flex min-h-[44px] sm:min-h-[34px] items-center gap-1.5 rounded-[3px] border px-2 sm:px-2.5 text-xs font-medium whitespace-nowrap transition-colors disabled:opacity-45 focus-visible:outline-[var(--shell-text)] ${
              isCopied
                ? 'border-[var(--status-ok)] bg-[var(--status-ok-bg)] text-[var(--status-ok)]'
                : 'border-[var(--shell-border)] bg-transparent text-[var(--shell-text)] hover:bg-[var(--shell-hover)] disabled:hover:bg-transparent'
            }`}
          >
            {isCopied ? (
              <CheckIcon className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <ShareIcon className="h-3.5 w-3.5 shrink-0" />
            )}
            <span>{isCopied ? t.shareCopied : t.shareBtn}</span>
          </button>

          <a
            href="https://github.com/MeinHserhT/bmk"
            target="_blank"
            rel="noopener noreferrer"
            id="nav-github-link"
            className="hidden sm:inline-flex min-h-[34px] items-center rounded-[3px] px-2.5 text-xs font-medium text-[var(--shell-muted)] no-underline transition-colors hover:bg-[var(--shell-hover)] hover:text-[var(--shell-text)] focus-visible:outline-[var(--shell-text)]"
          >
            {t.githubLabel}
          </a>

          <button
            type="button"
            id="btn-toggle-lang"
            onClick={onToggleLang}
            aria-label={t.langSwitchLabel}
            className="inline-flex min-h-[44px] min-w-[44px] sm:min-h-[34px] sm:min-w-[36px] items-center justify-center rounded-[3px] border border-[var(--shell-border)] bg-transparent px-2 font-mono text-xs font-semibold text-[var(--shell-text)] transition-colors hover:bg-[var(--shell-hover)] focus-visible:outline-[var(--shell-text)]"
          >
            {lang.toUpperCase()}
          </button>

          <button
            type="button"
            id="btn-toggle-theme"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? t.themeToLight : t.themeToDark}
            title={theme === 'dark' ? t.themeToLight : t.themeToDark}
            className="inline-flex min-h-[44px] min-w-[44px] sm:min-h-[34px] sm:min-w-[36px] items-center justify-center rounded-[3px] border border-[var(--shell-border)] bg-transparent text-[var(--shell-text)] transition-colors hover:bg-[var(--shell-hover)] focus-visible:outline-[var(--shell-text)]"
          >
            {theme === 'dark' ? (
              <SunIcon className="h-4 w-4" />
            ) : (
              <MoonIcon className="h-4 w-4" />
            )}
          </button>
        </nav>
      </div>
    </header>
  )
}
