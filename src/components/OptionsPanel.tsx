import { useState } from 'react'
import { DEFAULT_MINIFY_OPTIONS } from '../core/types'
import type { EncodingMode, MinifyOptions, WrapperMode } from '../core/types'
import type { Translations } from '../i18n/translations'
import { ChevronIcon } from './Icons'

interface OptionsPanelProps {
  options: MinifyOptions
  t: Translations
  onChange: (next: MinifyOptions) => void
}

export function OptionsPanel({ options, t, onChange }: OptionsPanelProps) {
  const [open, setOpen] = useState(false)

  const update = <K extends keyof MinifyOptions>(key: K, value: MinifyOptions[K]) => {
    onChange({ ...options, [key]: value })
  }

  return (
    <section
      aria-labelledby="options-toggle-btn"
      className="rounded-[10px] border"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-default)',
        boxShadow: 'var(--shadow-panel)',
      }}
    >
      <button
        type="button"
        id="options-toggle-btn"
        aria-expanded={open}
        aria-controls="terser-options-content"
        onClick={() => setOpen((prev) => !prev)}
        className="flex min-h-[44px] w-full items-center justify-between gap-2 px-4 py-2.5 text-left text-sm font-semibold"
        style={{ color: 'var(--text-primary)' }}
      >
        <span>{t.optionsToggle}</span>
        <ChevronIcon
          className={`h-4 w-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          id="terser-options-content"
          className="border-t px-4 py-3.5"
          style={{ borderColor: 'var(--border-default)' }}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label
                htmlFor="opt-wrapper-select"
                className="mb-1 block text-xs font-medium"
                style={{ color: 'var(--text-secondary)' }}
              >
                {t.optWrapper}
              </label>
              <select
                id="opt-wrapper-select"
                value={options.wrapper}
                onChange={(e) => update('wrapper', e.target.value as WrapperMode)}
                className="min-h-[44px] w-full rounded-[6px] border px-2.5 py-2 text-xs font-medium"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              >
                <option value="auto">{t.optWrapperAuto}</option>
                <option value="iife">{t.optWrapperIife}</option>
                <option value="async-iife">{t.optWrapperAsyncIife}</option>
                <option value="classic-iife">{t.optWrapperClassic}</option>
                <option value="none">{t.optWrapperNone}</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="opt-encoding-select"
                className="mb-1 block text-xs font-medium"
                style={{ color: 'var(--text-secondary)' }}
              >
                {t.optEncoding}
              </label>
              <select
                id="opt-encoding-select"
                value={options.encoding}
                onChange={(e) => update('encoding', e.target.value as EncodingMode)}
                className="min-h-[44px] w-full rounded-[6px] border px-2.5 py-2 text-xs font-medium"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              >
                <option value="compact">{t.optEncodingCompact}</option>
                <option value="full">{t.optEncodingFull}</option>
                <option value="raw">{t.optEncodingRaw}</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="opt-ecma-select"
                className="mb-1 block text-xs font-medium"
                style={{ color: 'var(--text-secondary)' }}
              >
                {t.optEcma}
              </label>
              <select
                id="opt-ecma-select"
                value={options.ecma}
                onChange={(e) => update('ecma', Number(e.target.value) as 5 | 2020 | 2022)}
                className="min-h-[44px] w-full rounded-[6px] border px-2.5 py-2 text-xs font-medium"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              >
                <option value={2022}>ES2022</option>
                <option value={2020}>ES2020</option>
                <option value={5}>ES5</option>
              </select>
            </div>
          </div>

          <div className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            <label className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] border px-3 text-xs font-medium" style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--bg-canvas)' }}>
              <input
                id="opt-compress"
                type="checkbox"
                checked={options.compress}
                onChange={(e) => update('compress', e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              <span>{t.optCompress}</span>
            </label>

            <label className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] border px-3 text-xs font-medium" style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--bg-canvas)' }}>
              <input
                id="opt-mangle"
                type="checkbox"
                checked={options.mangle}
                onChange={(e) => update('mangle', e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              <span>{t.optMangle}</span>
            </label>

            <label className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] border px-3 text-xs font-medium" style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--bg-canvas)' }}>
              <input
                id="opt-strip-comments"
                type="checkbox"
                checked={options.stripComments}
                onChange={(e) => update('stripComments', e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              <span>{t.optStripComments}</span>
            </label>

            <label className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] border px-3 text-xs font-medium" style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--bg-canvas)' }}>
              <input
                id="opt-drop-console"
                type="checkbox"
                checked={options.dropConsole}
                onChange={(e) => update('dropConsole', e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              <span>{t.optDropConsole}</span>
            </label>
          </div>

          <div className="mt-3 flex justify-end">
            <button
              type="button"
              id="btn-reset-options"
              onClick={() => onChange({ ...DEFAULT_MINIFY_OPTIONS })}
              className="inline-flex min-h-[40px] items-center rounded-[6px] border px-3 text-xs font-medium"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-secondary)',
              }}
            >
              {t.optionsReset}
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
