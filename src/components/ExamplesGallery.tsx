import { useState } from 'react'
import { EXAMPLES, getExampleBookmarkletUrl } from '../data/examples'
import type { BookmarkletExample, ExampleCategory } from '../data/examples'
import type { Language } from '../core/types'
import type { Translations } from '../i18n/translations'
import { BookmarkletLink } from './BookmarkletLink'
import { GripIcon } from './Icons'

interface ExamplesGalleryProps {
  lang: Language
  t: Translations
  onLoadExample: (example: BookmarkletExample) => void
}

type CategoryFilter = 'all' | ExampleCategory

export function ExamplesGallery({ lang, t, onLoadExample }: ExamplesGalleryProps) {
  const [filter, setFilter] = useState<CategoryFilter>('all')

  const categories: Array<{ id: CategoryFilter; label: string }> = [
    { id: 'all', label: t.catAll },
    { id: 'page', label: t.catPage },
    { id: 'navigation', label: t.catNavigation },
    { id: 'devtools', label: t.catDevtools },
  ]

  const filtered =
    filter === 'all' ? EXAMPLES : EXAMPLES.filter((item) => item.category === filter)

  return (
    <section
      id="examples"
      aria-labelledby="examples-heading"
      className="mt-10 border-t pt-8"
      style={{ borderColor: 'var(--border-default)' }}
    >
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <h2
            id="examples-heading"
            className="m-0 text-lg font-semibold tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            {t.examplesHeading}
          </h2>
          <p className="mt-1 mb-0 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {t.examplesSubtitle}
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter examples by category"
          className="flex flex-wrap items-center gap-1.5"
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
                className="inline-flex min-h-[44px] sm:min-h-[36px] items-center rounded-[6px] border px-3 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: active ? 'var(--accent)' : 'var(--bg-surface)',
                  borderColor: active ? 'var(--accent)' : 'var(--border-strong)',
                  color: active ? 'var(--accent-ink)' : 'var(--text-primary)',
                }}
              >
                {cat.label}
              </button>
            )
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((example) => {
          const previewHref = getExampleBookmarkletUrl(example)
          return (
            <article
              key={example.id}
              className="flex min-w-0 flex-col justify-between rounded-[10px] border p-4"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-default)',
                boxShadow: 'var(--shadow-panel)',
              }}
            >
              <div className="min-w-0">
                <h3
                  className="m-0 text-sm font-semibold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {example.title[lang]}
                </h3>
                <p
                  className="mt-1.5 mb-3 text-xs leading-relaxed"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {example.description[lang]}
                </p>
                <pre
                  className="m-0 max-h-[112px] overflow-auto rounded-[6px] border p-2.5 font-mono text-[11px] leading-relaxed"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-default)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <code>{example.code}</code>
                </pre>
              </div>

              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 pt-1">
                <BookmarkletLink
                  href={previewHref}
                  title={t.dragBookmarkletTitle}
                  className="bmk-drag-pill inline-flex min-h-[40px] max-w-[175px] items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold no-underline"
                >
                  <GripIcon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{example.bookmarkletName}</span>
                </BookmarkletLink>

                <button
                  type="button"
                  id={`btn-load-example-${example.id}`}
                  onClick={() => onLoadExample(example)}
                  className="inline-flex min-h-[40px] items-center rounded-[6px] border px-3 text-xs font-semibold"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {t.loadIntoEditor}
                </button>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
