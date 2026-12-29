import type { CompileMetrics, CompileTrigger } from '../core/types'
import type { Translations } from '../i18n/translations'
import { AlertIcon, CheckIcon } from './Icons'

interface MetricsBarProps {
  metrics: CompileMetrics
  isCompiling: boolean
  hasError: boolean
  isEmpty: boolean
  lastTrigger: CompileTrigger
  t: Translations
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  return `${(bytes / 1024).toFixed(2)} KB`
}

export function MetricsBar({
  metrics,
  isCompiling,
  hasError,
  isEmpty,
  lastTrigger,
  t,
}: MetricsBarProps) {
  const statusText = isCompiling
    ? t.statusMinifying
    : hasError
      ? t.statusError
      : lastTrigger === 'paste' && !isEmpty
        ? t.statusAutoPaste
        : t.statusReady

  const lengthLabel =
    metrics.lengthStatus === 'danger'
      ? t.lengthDanger
      : metrics.lengthStatus === 'caution'
        ? t.lengthCaution
        : t.lengthSafe

  const lengthColor =
    metrics.lengthStatus === 'danger'
      ? 'var(--status-error)'
      : metrics.lengthStatus === 'caution'
        ? 'var(--status-warning)'
        : 'var(--status-success)'

  const lengthBg =
    metrics.lengthStatus === 'danger'
      ? 'var(--status-error-bg)'
      : metrics.lengthStatus === 'caution'
        ? 'var(--status-warning-bg)'
        : 'var(--status-success-bg)'

  return (
    <section
      aria-label="Minification metrics"
      aria-live="polite"
      className="rounded-[10px] border p-3.5"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-default)',
        boxShadow: 'var(--shadow-panel)',
      }}
    >
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span
            id="compile-status-badge"
            className="inline-flex items-center gap-1.5 rounded-[4px] px-2 py-0.5 font-semibold"
            style={{
              backgroundColor: hasError
                ? 'var(--status-error-bg)'
                : isCompiling
                  ? 'var(--bg-subtle)'
                  : 'var(--accent-tint)',
              color: hasError
                ? 'var(--status-error)'
                : isCompiling
                  ? 'var(--text-secondary)'
                  : 'var(--accent-tint-text)',
            }}
          >
            {statusText}
          </span>

          {metrics.detectedAsync && !hasError && !isEmpty && (
            <span
              className="rounded-[4px] border px-2 py-0.5 font-mono text-[11px] font-medium"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderColor: 'var(--border-default)',
                color: 'var(--text-primary)',
              }}
            >
              {t.autoAsyncDetected}
            </span>
          )}
        </div>

        {!isEmpty && !hasError && (
          <span className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
            {t.metricSpeed}: {metrics.durationMs.toFixed(1)} ms
          </span>
        )}
      </div>

      <dl className="m-0 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div
          className="rounded-[6px] border px-2.5 py-2"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--border-default)',
          }}
        >
          <dt className="text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>
            {t.metricOriginal}
          </dt>
          <dd className="m-0 mt-0.5 font-mono text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            {formatBytes(metrics.rawBytes)}
          </dd>
        </div>

        <div
          className="rounded-[6px] border px-2.5 py-2"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--border-default)',
          }}
        >
          <dt className="text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>
            {t.metricMinified}
          </dt>
          <dd className="m-0 mt-0.5 font-mono text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            {hasError || isEmpty ? '0 B' : formatBytes(metrics.minifiedBytes)}
          </dd>
        </div>

        <div
          className="rounded-[6px] border px-2.5 py-2"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--border-default)',
          }}
        >
          <dt className="text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>
            {t.metricSaved}
          </dt>
          <dd
            className="m-0 mt-0.5 font-mono text-sm font-semibold"
            style={{
              color:
                !hasError && !isEmpty && metrics.savedPercent > 0
                  ? 'var(--status-success)'
                  : 'var(--text-primary)',
            }}
          >
            {hasError || isEmpty
              ? '0%'
              : `${metrics.savedPercent >= 0 ? '-' : '+'}${Math.abs(metrics.savedPercent).toFixed(1)}%`}
          </dd>
        </div>

        <div
          className="rounded-[6px] border px-2.5 py-2"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--border-default)',
          }}
        >
          <dt className="text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>
            {t.metricBookmarklet}
          </dt>
          <dd className="m-0 mt-0.5 font-mono text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            {hasError || isEmpty ? '0 B' : formatBytes(metrics.bookmarkletBytes)}
          </dd>
        </div>
      </dl>

      {!isEmpty && !hasError && (
        <div
          className="mt-2.5 flex items-center gap-1.5 rounded-[6px] px-2.5 py-1.5 text-xs font-medium"
          style={{
            backgroundColor: lengthBg,
            color: lengthColor,
          }}
        >
          {metrics.lengthStatus === 'safe' ? (
            <CheckIcon className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <AlertIcon className="h-3.5 w-3.5 shrink-0" />
          )}
          <span>{lengthLabel}</span>
        </div>
      )}
    </section>
  )
}
