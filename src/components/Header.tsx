import type { Language, ThemeMode } from '../core/types'
import type { Translations } from '../i18n/translations'
import { CheckIcon, MoonIcon, ShareIcon, SunIcon } from './Icons'

interface HeaderProps {
  t: Translations
  lang: Language
  theme: ThemeMode
  shareStatus: 'idle' | 'copied' | 'too-long'
  canShare: boolean
  onToggleLang: () => void
  onToggleTheme: () => void
  onShare: () => void
}

export function Header({
  t,
  lang,
  theme,
  shareStatus,
  canShare,
  onToggleLang,
  onToggleTheme,
  onShare,
}: HeaderProps) {
  return (
    <header
      className="sticky top-0 z-30 border-b"
      style={{
        backgroundColor: 'var(--bg-canvas)',
        borderColor: 'var(--border-default)',
      }}
    >
      <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
        <div className="flex min-w-0 items-baseline gap-3">
          <h1 className="m-0 flex items-baseline gap-2.5 text-lg font-semibold tracking-tight sm:text-xl">
            <span
              className="font-mono font-semibold px-2 py-0.5 rounded-[6px] border"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            >
              bmk
            </span>
            <span
              className="hidden text-sm font-normal sm:inline truncate"
              style={{ color: 'var(--text-secondary)' }}
            >
              {t.brandSubtitle}
            </span>
          </h1>
        </div>

        <nav
          aria-label="Primary"
          className="flex flex-wrap items-center gap-1.5 sm:gap-2"
        >
          <a
            href="#examples"
            id="nav-examples-link"
            className="inline-flex min-h-[44px] items-center rounded-[6px] px-3 text-sm font-medium transition-colors hover:underline"
            style={{ color: 'var(--text-primary)' }}
          >
            {t.navExamples}
          </a>

          <a
            href="https://github.com/MeinHserhT/bmk"
            target="_blank"
            rel="noopener noreferrer"
            id="nav-github-link"
            className="hidden sm:inline-flex min-h-[44px] items-center rounded-[6px] px-3 text-sm font-medium transition-colors hover:underline"
            style={{ color: 'var(--text-primary)' }}
          >
            {t.navGithub}
          </a>

          <button
            type="button"
            id="btn-share-link"
            onClick={onShare}
            disabled={!canShare}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[6px] border px-3 text-sm font-medium transition-colors disabled:opacity-50"
            style={{
              backgroundColor:
                shareStatus === 'copied' ? 'var(--status-success-bg)' : 'var(--bg-surface)',
              borderColor:
                shareStatus === 'copied' ? 'var(--status-success)' : 'var(--border-strong)',
              color:
                shareStatus === 'copied' ? 'var(--status-success)' : 'var(--text-primary)',
            }}
          >
            {shareStatus === 'copied' ? <CheckIcon /> : <ShareIcon />}
            <span>{shareStatus === 'copied' ? t.shareCopied : t.shareButton}</span>
          </button>

          <button
            type="button"
            id="btn-toggle-lang"
            onClick={onToggleLang}
            aria-label={t.langSwitchLabel}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[6px] border px-2.5 font-mono text-xs font-semibold transition-colors"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            {lang.toUpperCase()}
          </button>

          <button
            type="button"
            id="btn-toggle-theme"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? t.themeToLight : t.themeToDark}
            title={theme === 'dark' ? t.themeToLight : t.themeToDark}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[6px] border transition-colors"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </button>
        </nav>
      </div>
    </header>
  )
}
