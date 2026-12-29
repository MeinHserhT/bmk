import { useEffect, useRef, useState } from 'react'
import { EXAMPLES, getExampleBookmarkletUrl } from '../data/examples'
import type { BookmarkletExample, ExampleCategory } from '../data/examples'
import type { Language } from '../core/types'
import type { Translations } from '../i18n/translations'
import { BookmarkletLink } from './BookmarkletLink'
import { CloseIcon, GripIcon } from './Icons'

export interface ExamplesDrawerProps {
  open: boolean
  lang: Language
  t: Translations
  onClose: () => void
  onLoadExample: (example: BookmarkletExample) => void
}

type CategoryFilter = 'all' | ExampleCategory

export function ExamplesDrawer({
  open,
  lang,
  t,
  onClose,
  onLoadExample,
}: ExamplesDrawerProps) {
  const [filter, setFilter] = useState<CategoryFilter>('all')
  const panelRef = useRef<HTMLDivElement | null>(null)
  const closeBtnRef = useRef<HTMLButtonElement | null>(null)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!open) return

    closeBtnRef.current?.focus()

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onCloseRef.current()
        return
      }

      if (event.key !== 'Tab') return
      const panel = panelRef.current
      if (!panel) return

      const focusables = panel.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )
      if (focusables.length === 0) return

      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      const active = document.activeElement

      if (event.shiftKey && active === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && active === last) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = prevOverflow
    }
  }, [open])

  if (!open) return null

  const categories: Array<{ id: CategoryFilter; label: string }> = [
    { id: 'all', label: t.catAll },
    { id: 'page', label: t.catPage },
    { id: 'navigation', label: t.catNavigation },
    { id: 'devtools', label: t.catDevtools },
  ]

  const filtered =
    filter === 'all' ? EXAMPLES : EXAMPLES.filter((item) => item.category === filter)

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-[#09172B]/45"
      />

      <div
        ref={panelRef}
        id="examples-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="examples-drawer-title"
        className="bmk-drawer-panel relative z-10 flex h-full w-full max-w-[420px] flex-col border-l border-[var(--border-strong)] bg-[var(--ground)] text-[var(--text)]"
      >
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--subbar)] px-4 py-2.5">
          <div className="flex min-w-0 items-baseline gap-2">
            <h2
              id="examples-drawer-title"
              className="m-0 truncate text-sm font-semibold tracking-tight text-[var(--text)]"
            >
              {t.drawerTitle}
            </h2>
            <span className="font-mono text-xs tabular-nums text-[var(--muted)]">
              ({filtered.length}/{EXAMPLES.length})
            </span>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            id="btn-close-drawer"
            onClick={onClose}
            aria-label={t.drawerClose}
            title={t.drawerClose}
            className="inline-flex min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-[32px] shrink-0 items-center justify-center rounded-[3px] border border-[var(--border-strong)] bg-[var(--ground)] text-[var(--text)] transition-colors hover:bg-[var(--pane-alt)]"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        <div
          role="group"
          aria-label={t.drawerTitle}
          className="flex shrink-0 flex-wrap items-center gap-1.5 border-b border-[var(--border)] bg-[var(--ground)] px-4 py-2"
        >
          {categories.map((cat) => {
            const active = filter === cat.id
            return (
              <button
                key={cat.id}
                type="button"
                id={`filter-cat-${cat.id}`}
                aria-pressed={active}
                onClick={() => setFilter(cat.id)}
                className={`inline-flex min-h-[44px] sm:min-h-[30px] items-center rounded-[3px] border px-2.5 text-xs transition-colors ${
                  active
                    ? 'border-[var(--navy-tint-text)] bg-[var(--navy-tint)] font-semibold text-[var(--navy-tint-text)]'
                    : 'border-[var(--border)] bg-[var(--ground)] font-medium text-[var(--muted)] hover:border-[var(--border-strong)] hover:text-[var(--text)]'
                }`}
              >
                {cat.label}
              </button>
            )
          })}
        </div>

        <ul className="m-0 flex-1 list-none divide-y divide-[var(--border)] overflow-y-auto p-0">
          {filtered.map((example) => {
            const previewHref = getExampleBookmarkletUrl(example)
            return (
              <li
                key={example.id}
                className="px-4 py-3 transition-colors hover:bg-[var(--pane-alt)]"
              >
                <div className="min-w-0">
                  <h3 className="m-0 text-[13px] font-semibold leading-snug text-[var(--text)]">
                    {example.title[lang]}
                  </h3>
                  <p className="mt-0.5 mb-0 truncate text-xs leading-snug text-[var(--muted)]">
                    {example.description[lang]}
                  </p>
                </div>

                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <BookmarkletLink
                    href={previewHref}
                    title={t.dragExampleHint}
                    className="bmk-drag-tag inline-flex min-h-[44px] sm:min-h-[30px] max-w-[220px] items-center gap-1.5 rounded-[3px] px-2.5 text-xs font-semibold no-underline"
                  >
                    <GripIcon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{example.bookmarkletName}</span>
                  </BookmarkletLink>

                  <button
                    type="button"
                    id={`btn-load-example-${example.id}`}
                    onClick={() => {
                      onLoadExample(example)
                      onClose()
                    }}
                    className="inline-flex min-h-[44px] sm:min-h-[30px] shrink-0 items-center rounded-[3px] border border-[var(--border-strong)] bg-[var(--ground)] px-3 text-xs font-semibold text-[var(--text)] transition-colors hover:bg-[var(--subbar)]"
                  >
                    {t.loadBtn}
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
