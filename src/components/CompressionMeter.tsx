import type { CompileMetrics } from '../core/types'
import type { Translations } from '../i18n/translations'
import { AlertIcon, CheckIcon } from './Icons'

interface CompressionMeterProps {
  metrics: CompileMetrics
  isCompiling: boolean
  hasError: boolean
  isEmpty: boolean
  isPaste: boolean
  t: Translations
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  return `${(bytes / 1024).toFixed(2)} KB`
}

export function CompressionMeter({
  metrics,
  isCompiling,
  hasError,
  isEmpty,
  isPaste,
  t,
}: CompressionMeterProps) {
  const status = isCompiling
    ? {
        label: t.stampMinifying,
        style: { borderColor: 'var(--border-strong)', backgroundColor: 'var(--ground)', color: 'var(--muted)' },
      }
    : hasError
      ? {
          label: t.stampError,
          style: { borderColor: 'var(--status-err)', backgroundColor: 'var(--status-err-bg)', color: 'var(--status-err)' },
        }
      : isEmpty
        ? {
            label: t.stampReady,
            style: { borderColor: 'var(--border-strong)', backgroundColor: 'var(--ground)', color: 'var(--muted)' },
          }
        : isPaste
          ? {
              label: t.stampAutoPaste,
              style: { borderColor: 'var(--navy-tint-text)', backgroundColor: 'var(--navy-tint)', color: 'var(--navy-tint-text)' },
            }
          : {
              label: t.stampReady,
              style: { borderColor: 'var(--status-ok)', backgroundColor: 'var(--status-ok-bg)', color: 'var(--status-ok)' },
            }

  const lengthLabel =
    metrics.lengthStatus === 'danger'
      ? t.stampDanger
      : metrics.lengthStatus === 'caution'
        ? t.stampCaution
        : t.stampSafe

  const lengthColor =
    metrics.lengthStatus === 'danger'
      ? 'var(--status-err)'
      : metrics.lengthStatus === 'caution'
        ? 'var(--status-warn)'
        : 'var(--status-ok)'

  const lengthBg =
    metrics.lengthStatus === 'danger'
      ? 'var(--status-err-bg)'
      : metrics.lengthStatus === 'caution'
        ? 'var(--status-warn-bg)'
        : 'var(--status-ok-bg)'

  const showMeterBar = !isEmpty && !hasError && metrics.rawBytes > 0
  const denom = Math.max(metrics.rawBytes, metrics.bookmarkletBytes, metrics.minifiedBytes, 1)
  const minifiedRatio = Math.max(0, Math.min(1, metrics.minifiedBytes / denom))
  const urlTotalRatio = Math.max(minifiedRatio, Math.min(1, metrics.bookmarkletBytes / denom))

  return (
    <section
      aria-label="Minification metrics"
      aria-live="polite"
      className="shrink-0 border-b border-[var(--border)] bg-[var(--subbar)] px-4 py-2.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs">
          {!isEmpty && !hasError ? (
            <>
              <span
                id="compression-delta"
                className="font-semibold"
                style={{
                  color: metrics.savedPercent > 0 ? 'var(--status-ok)' : 'var(--muted)',
                }}
              >
                {metrics.savedPercent >= 0 ? '-' : '+'}
                {Math.abs(metrics.savedPercent).toFixed(1)}%
              </span>

              <span className="text-[var(--text)]">
                {formatBytes(metrics.rawBytes)}{' '}
                <span className="text-[var(--muted)]" aria-hidden="true">
                  →
                </span>{' '}
                {formatBytes(metrics.minifiedBytes)}
              </span>

              <span className="text-[var(--muted)]">
                {t.urlSizePrefix}{' '}
                <span className="font-medium text-[var(--text)]">
                  {formatBytes(metrics.bookmarkletBytes)}
                </span>
              </span>
            </>
          ) : hasError ? (
            <span className="text-[var(--muted)]">{formatBytes(metrics.rawBytes)}</span>
          ) : (
            <span className="text-[var(--muted)]">0 B</span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span
            id="compile-status-badge"
            className="bmk-stamp"
            style={status.style}
          >
            {status.label}
          </span>

          {metrics.detectedAsync && !hasError && !isEmpty && (
            <span
              id="async-status-badge"
              className="bmk-stamp"
              style={{
                borderColor: 'var(--navy-tint-text)',
                backgroundColor: 'var(--navy-tint)',
                color: 'var(--navy-tint-text)',
              }}
            >
              {t.stampAsync}
            </span>
          )}

          {!isEmpty && !hasError && (
            <>
              <span
                id="length-status-badge"
                className="bmk-stamp"
                style={{
                  borderColor: lengthColor,
                  backgroundColor: lengthBg,
                  color: lengthColor,
                }}
              >
                {metrics.lengthStatus === 'safe' ? (
                  <CheckIcon className="h-3 w-3 shrink-0" />
                ) : (
                  <AlertIcon className="h-3 w-3 shrink-0" />
                )}
                <span>{lengthLabel}</span>
              </span>

              <span className="font-mono text-[11px] text-[var(--muted)]">
                {metrics.durationMs.toFixed(1)} ms
              </span>
            </>
          )}
        </div>
      </div>

      {showMeterBar && (
        <div
          aria-hidden="true"
          title={`${formatBytes(metrics.minifiedBytes)} / ${formatBytes(metrics.bookmarkletBytes)} / ${formatBytes(metrics.rawBytes)}`}
          className="relative mt-2 h-[6px] w-full overflow-hidden rounded-[2px] bg-[var(--meter-track)]"
        >
          <div
            className="bmk-meter-fill absolute inset-0 bg-[var(--meter-url)]"
            style={{ transform: `scaleX(${urlTotalRatio})` }}
          />
          <div
            className="bmk-meter-fill absolute inset-0 bg-[var(--meter-minified)]"
            style={{ transform: `scaleX(${minifiedRatio})` }}
          />
        </div>
      )}
    </section>
  )
}
