import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, ClipboardEvent, DragEvent } from 'react'
import { getUtf8ByteLength } from '../core/bookmarklet'
import {
  DEFAULT_BADGE_CONFIG,
  FAVICON_COLOR_PRESETS,
  extractBadgeInitials,
  limitBadgeText,
  pickContrastingTextColor,
  rasterizeImageFileToFavicon,
  renderBadgeFaviconDataUrl,
} from '../core/favicon'
import type {
  BookmarkletFavicon,
  FaviconBadgeConfig,
  FaviconFgMode,
  FaviconShape,
  Language,
} from '../core/types'
import type { Translations } from '../i18n/translations'
import {
  AlertIcon,
  BadgeIcon,
  CheckIcon,
  ClipboardIcon,
  CloseIcon,
  DownloadIcon,
  GlobeIcon,
  TrashIcon,
  UploadIcon,
} from './Icons'

export interface FaviconPickerProps {
  open: boolean
  title: string
  favicon: BookmarkletFavicon | null
  lang: Language
  t: Translations
  canExport: boolean
  onChange: (next: BookmarkletFavicon | null) => void
  onDownloadBookmarksHtml: () => void
  onClose: () => void
}

function formatByteSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  return `${(bytes / 1024).toFixed(1)} KB`
}

export function FaviconPicker({
  open,
  title,
  favicon,
  lang,
  t,
  canExport,
  onChange,
  onDownloadBookmarksHtml,
  onClose,
}: FaviconPickerProps) {
  const [draftBadgeConfig, setDraftBadgeConfig] = useState<FaviconBadgeConfig>(() => ({
    ...DEFAULT_BADGE_CONFIG,
    text: extractBadgeInitials(title),
  }))
  const [isProcessing, setIsProcessing] = useState(false)
  const [isDragOver, setIsDragOver] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const panelRef = useRef<HTMLDivElement | null>(null)
  const closeBtnRef = useRef<HTMLButtonElement | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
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

  const badgeConfig =
    favicon?.source === 'badge' && favicon.badge ? favicon.badge : draftBadgeConfig
  const displayLabel = title.trim() || 'Bookmarklet'

  const processBlob = async (blob: Blob, fileName?: string) => {
    setErrorMsg(null)
    setIsProcessing(true)
    const res = await rasterizeImageFileToFavicon(blob, fileName)
    setIsProcessing(false)

    if (!res.ok) {
      const msg =
        res.reason === 'too-large'
          ? t.faviconErrTooLarge
          : res.reason === 'invalid-type'
            ? t.faviconErrInvalidType
            : t.faviconErrDecode
      setErrorMsg(msg)
      return
    }

    onChange({
      dataUrl: res.dataUrl,
      source: 'upload',
      fileName,
    })
  }

  const handleFileInputChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    await processBlob(file, file.name)
  }

  const handlePasteButton = async () => {
    setErrorMsg(null)
    if (!navigator.clipboard || typeof navigator.clipboard.read !== 'function') {
      setErrorMsg(t.faviconErrPasteUnavailable)
      return
    }

    try {
      const items = await navigator.clipboard.read()
      for (const item of items) {
        const imageType = item.types.find((type) => type.startsWith('image/'))
        if (imageType) {
          const blob = await item.getType(imageType)
          await processBlob(blob)
          return
        }
      }
      setErrorMsg(t.faviconErrPasteEmpty)
    } catch {
      setErrorMsg(t.faviconErrPasteUnavailable)
    }
  }

  const handleContainerPaste = async (e: ClipboardEvent<HTMLDivElement>) => {
    const files = e.clipboardData?.files
    if (files && files.length > 0) {
      const imgFile = Array.from(files).find((f) => f.type.startsWith('image/'))
      if (imgFile) {
        e.preventDefault()
        await processBlob(imgFile, imgFile.name || undefined)
        return
      }
    }

    const items = e.clipboardData?.items
    if (items) {
      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          const blob = item.getAsFile()
          if (blob) {
            e.preventDefault()
            await processBlob(blob)
            return
          }
        }
      }
    }
  }

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    if (!isDragOver) setIsDragOver(true)
  }

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setIsDragOver(false)
    }
  }

  const handleDrop = async (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragOver(false)
    const file = e.dataTransfer?.files?.[0]
    if (!file) return
    await processBlob(file, file.name)
  }

  const applyBadgeConfig = (next: FaviconBadgeConfig) => {
    setDraftBadgeConfig(next)
    setErrorMsg(null)
    const dataUrl = renderBadgeFaviconDataUrl(next)
    if (dataUrl) {
      onChange({
        dataUrl,
        source: 'badge',
        badge: next,
      })
    }
  }

  const handleApplyInitialsBadge = () => {
    const next: FaviconBadgeConfig = {
      ...badgeConfig,
      text: extractBadgeInitials(title),
    }
    applyBadgeConfig(next)
  }

  const handleRemove = () => {
    setErrorMsg(null)
    onChange(null)
  }

  const faviconBytes = favicon ? getUtf8ByteLength(favicon.dataUrl) : 0
  const shapes: Array<{ id: FaviconShape; label: string }> = [
    { id: 'rounded', label: t.faviconShapeRounded },
    { id: 'circle', label: t.faviconShapeCircle },
    { id: 'square', label: t.faviconShapeSquare },
  ]
  const fgModes: Array<{ id: FaviconFgMode; label: string }> = [
    { id: 'auto', label: t.faviconFgAuto },
    { id: 'light', label: t.faviconFgLight },
    { id: 'dark', label: t.faviconFgDark },
  ]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-[#09172B]/45"
      />

      <div
        ref={panelRef}
        id="favicon-picker-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="favicon-picker-title"
        onPaste={handleContainerPaste}
        className="bmk-dialog-panel relative z-10 flex max-h-[90dvh] w-full max-w-[460px] flex-col overflow-hidden rounded-[4px] border border-[var(--border-strong)] bg-[var(--ground)] text-[var(--text)]"
      >
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--subbar)] px-4 py-2.5">
          <div className="flex min-w-0 items-baseline gap-2">
            <h2
              id="favicon-picker-title"
              className="m-0 truncate text-sm font-semibold tracking-tight text-[var(--text)]"
            >
              {t.faviconPickerTitle}
            </h2>
            {favicon && (
              <span
                id="favicon-size-meta"
                className="font-mono text-[11px] tabular-nums text-[var(--muted)]"
              >
                {formatByteSize(faviconBytes)}
              </span>
            )}
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            id="btn-close-favicon-picker"
            aria-label={t.faviconCloseBtn}
            onClick={onClose}
            className="inline-flex min-h-[44px] min-w-[44px] sm:min-h-[30px] sm:min-w-[30px] shrink-0 items-center justify-center rounded-[3px] border border-[var(--border-strong)] bg-[var(--ground)] text-[var(--text)] transition-colors hover:bg-[var(--pane-alt)]"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          <div
            id="favicon-dropzone"
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className="rounded-[3px] border p-3 transition-colors"
            style={{
              backgroundColor: isDragOver ? 'var(--navy-tint)' : 'var(--pane-alt)',
              borderColor: isDragOver ? 'var(--accent)' : 'var(--border)',
              borderStyle: isDragOver ? 'dashed' : 'solid',
            }}
          >
            <input
              ref={fileInputRef}
              id="favicon-file-input"
              type="file"
              accept="image/*,.ico,.svg"
              onChange={handleFileInputChange}
              className="sr-only"
              aria-label={t.faviconUploadBtn}
            />

            <div className="flex items-center gap-3">
              <div className="bmk-favicon-checker flex h-11 w-11 shrink-0 items-center justify-center rounded-[3px] border border-[var(--border-strong)]">
                {favicon ? (
                  <img
                    id="favicon-preview-img"
                    src={favicon.dataUrl}
                    width={32}
                    height={32}
                    alt={t.faviconImgAlt}
                    className="h-8 w-8 object-contain"
                  />
                ) : (
                  <GlobeIcon className="h-5 w-5 text-[var(--muted)]" />
                )}
              </div>

              <p
                role={isProcessing ? 'status' : undefined}
                className="m-0 min-w-0 flex-1 text-xs leading-snug text-[var(--muted)]"
              >
                {isDragOver
                  ? t.faviconDropHint
                  : isProcessing
                    ? t.faviconProcessing
                    : favicon
                      ? t.faviconReadyMeta(favicon.source, favicon.fileName)
                      : t.faviconEmptyHint}
              </p>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                id="btn-favicon-upload"
                onClick={() => fileInputRef.current?.click()}
                disabled={isProcessing}
                className="inline-flex min-h-[44px] sm:min-h-[34px] items-center gap-1.5 rounded-[3px] border border-[var(--border-strong)] bg-[var(--ground)] px-2.5 text-xs font-medium text-[var(--text)] transition-colors hover:bg-[var(--subbar)] disabled:opacity-45"
              >
                <UploadIcon className="h-3.5 w-3.5 shrink-0" />
                <span>{t.faviconUploadBtn}</span>
              </button>

              <button
                type="button"
                id="btn-favicon-paste"
                onClick={handlePasteButton}
                disabled={isProcessing}
                className="inline-flex min-h-[44px] sm:min-h-[34px] items-center gap-1.5 rounded-[3px] border border-[var(--border-strong)] bg-[var(--ground)] px-2.5 text-xs font-medium text-[var(--text)] transition-colors hover:bg-[var(--subbar)] disabled:opacity-45"
              >
                <ClipboardIcon className="h-3.5 w-3.5 shrink-0" />
                <span>{t.faviconPasteBtn}</span>
              </button>

              <button
                type="button"
                id="btn-favicon-badge"
                onClick={handleApplyInitialsBadge}
                disabled={isProcessing}
                className="inline-flex min-h-[44px] sm:min-h-[34px] items-center gap-1.5 rounded-[3px] border px-2.5 text-xs font-medium transition-colors disabled:opacity-45"
                style={{
                  backgroundColor:
                    favicon?.source === 'badge' ? 'var(--navy-tint)' : 'var(--ground)',
                  borderColor:
                    favicon?.source === 'badge' ? 'var(--navy-tint-text)' : 'var(--border-strong)',
                  color:
                    favicon?.source === 'badge' ? 'var(--navy-tint-text)' : 'var(--text)',
                }}
              >
                <BadgeIcon className="h-3.5 w-3.5 shrink-0" />
                <span>{t.faviconBadgeBtn}</span>
              </button>

              {favicon && (
                <button
                  type="button"
                  id="btn-favicon-remove"
                  onClick={handleRemove}
                  className="inline-flex min-h-[44px] sm:min-h-[34px] items-center gap-1.5 rounded-[3px] border border-[var(--border-strong)] bg-[var(--ground)] px-2.5 text-xs font-medium text-[var(--muted)] transition-colors hover:bg-[var(--subbar)] hover:text-[var(--text)]"
                >
                  <TrashIcon className="h-3.5 w-3.5 shrink-0" />
                  <span>{t.faviconRemoveBtn}</span>
                </button>
              )}
            </div>

            {errorMsg && (
              <div
                id="favicon-error-banner"
                role="alert"
                className="mt-2.5 flex items-start justify-between gap-2 rounded-[3px] border px-2.5 py-2 text-xs font-medium"
                style={{
                  backgroundColor: 'var(--status-err-bg)',
                  borderColor: 'var(--status-err)',
                  color: 'var(--status-err)',
                }}
              >
                <div className="flex items-start gap-1.5">
                  <AlertIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setErrorMsg(null)}
                  className="inline-flex min-h-[44px] sm:min-h-[26px] shrink-0 items-center px-1.5 text-xs font-semibold underline"
                  style={{ color: 'inherit' }}
                >
                  {t.dismiss}
                </button>
              </div>
            )}
          </div>

          <div
            id="favicon-badge-builder"
            className="space-y-3 rounded-[3px] border border-[var(--border)] bg-[var(--pane-alt)] p-3"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
              <div>
                <label
                  htmlFor="favicon-badge-text"
                  className="mb-1 block text-xs font-medium text-[var(--muted)]"
                >
                  {t.faviconBadgeTextLabel}
                </label>
                <input
                  id="favicon-badge-text"
                  type="text"
                  value={badgeConfig.text}
                  maxLength={6}
                  placeholder={t.faviconBadgeTextPlaceholder}
                  onChange={(e) =>
                    applyBadgeConfig({
                      ...badgeConfig,
                      text: limitBadgeText(e.target.value),
                    })
                  }
                  className="min-h-[44px] sm:min-h-[34px] w-full rounded-[3px] border border-[var(--border-strong)] bg-[var(--ground)] px-2.5 font-mono text-sm font-semibold text-[var(--text)] placeholder:text-[var(--muted)]"
                />
              </div>

              <div>
                <span className="mb-1 block text-xs font-medium text-[var(--muted)]">
                  {t.faviconBadgeShapeLabel}
                </span>
                <div
                  role="group"
                  aria-label={t.faviconBadgeShapeLabel}
                  className="flex flex-wrap gap-1.5"
                >
                  {shapes.map((shape) => {
                    const active = badgeConfig.shape === shape.id
                    return (
                      <button
                        key={shape.id}
                        type="button"
                        id={`btn-favicon-shape-${shape.id}`}
                        aria-pressed={active}
                        onClick={() => applyBadgeConfig({ ...badgeConfig, shape: shape.id })}
                        className="inline-flex min-h-[44px] sm:min-h-[34px] flex-1 items-center justify-center rounded-[3px] border px-2 text-xs font-semibold transition-colors"
                        style={{
                          backgroundColor: active ? 'var(--navy-tint)' : 'var(--ground)',
                          borderColor: active ? 'var(--navy-tint-text)' : 'var(--border-strong)',
                          color: active ? 'var(--navy-tint-text)' : 'var(--text)',
                        }}
                      >
                        {shape.label}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-medium text-[var(--muted)]">
                {t.faviconBadgeColorLabel}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {FAVICON_COLOR_PRESETS.map((preset) => {
                  const selected = badgeConfig.bgColor.toLowerCase() === preset.hex.toLowerCase()
                  const checkColor = pickContrastingTextColor(preset.hex, 'auto')
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      id={`btn-favicon-color-${preset.id}`}
                      aria-label={preset.label[lang]}
                      aria-pressed={selected}
                      title={preset.label[lang]}
                      onClick={() => applyBadgeConfig({ ...badgeConfig, bgColor: preset.hex })}
                      className="inline-flex h-11 w-11 sm:h-8 sm:w-8 items-center justify-center rounded-[3px] border transition-transform active:scale-95"
                      style={{
                        backgroundColor: preset.hex,
                        borderColor: selected ? 'var(--text)' : 'var(--border)',
                        borderWidth: selected ? '2px' : '1px',
                        color: checkColor,
                      }}
                    >
                      {selected && <CheckIcon className="h-3.5 w-3.5" />}
                    </button>
                  )
                })}

                <label
                  htmlFor="favicon-badge-custom-color"
                  className="inline-flex min-h-[44px] sm:min-h-[32px] items-center gap-1.5 rounded-[3px] border border-[var(--border-strong)] bg-[var(--ground)] px-2 font-mono text-xs text-[var(--text)]"
                >
                  <input
                    id="favicon-badge-custom-color"
                    type="color"
                    value={badgeConfig.bgColor}
                    aria-label={t.faviconBadgeCustomColor}
                    onChange={(e) => applyBadgeConfig({ ...badgeConfig, bgColor: e.target.value })}
                    className="h-5 w-5 border-0 bg-transparent p-0"
                  />
                  <span>{badgeConfig.bgColor.toUpperCase()}</span>
                </label>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-[var(--muted)]">
                {t.faviconBadgeFgLabel}
              </span>
              <div role="group" aria-label={t.faviconBadgeFgLabel} className="flex items-center gap-1.5">
                {fgModes.map((mode) => {
                  const active = badgeConfig.fgMode === mode.id
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      id={`btn-favicon-fg-${mode.id}`}
                      aria-pressed={active}
                      onClick={() => applyBadgeConfig({ ...badgeConfig, fgMode: mode.id })}
                      className="inline-flex min-h-[44px] min-w-[44px] sm:min-h-[30px] sm:min-w-0 items-center justify-center rounded-[3px] border px-2.5 text-xs font-semibold transition-colors"
                      style={{
                        backgroundColor: active ? 'var(--navy-tint)' : 'var(--ground)',
                        borderColor: active ? 'var(--navy-tint-text)' : 'var(--border-strong)',
                        color: active ? 'var(--navy-tint-text)' : 'var(--text)',
                      }}
                    >
                      {mode.label}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          <div
            id="bookmarks-bar-preview"
            className="flex flex-wrap items-center justify-between gap-2 rounded-[3px] border border-[var(--border)] bg-[var(--subbar)] px-3 py-2"
          >
            <span className="text-[11px] font-medium text-[var(--muted)]">
              {t.faviconPreviewLabel}
            </span>

            <div className="flex items-center gap-2">
              <div className="inline-flex max-w-[180px] items-center gap-1.5 rounded-[3px] border border-[var(--border)] bg-[var(--ground)] px-2 py-1 text-xs font-medium text-[var(--text)]">
                {favicon ? (
                  <img
                    src={favicon.dataUrl}
                    width={16}
                    height={16}
                    alt=""
                    className="h-4 w-4 shrink-0 object-contain"
                  />
                ) : (
                  <GlobeIcon className="h-4 w-4 shrink-0 text-[var(--muted)]" />
                )}
                <span className="truncate">{displayLabel}</span>
              </div>

              <div
                title={t.faviconPreviewIconOnly}
                className="inline-flex h-7 w-7 items-center justify-center rounded-[3px] border border-[var(--border)] bg-[var(--ground)] text-[var(--muted)]"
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
            </div>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] bg-[var(--subbar)] px-4 py-2.5">
          <p className="m-0 min-w-0 flex-1 text-[11px] leading-snug text-[var(--muted)]">
            {t.faviconExportHint}
          </p>

          <button
            type="button"
            id="btn-download-bookmarks-dialog"
            onClick={onDownloadBookmarksHtml}
            disabled={!canExport}
            className="inline-flex min-h-[44px] sm:min-h-[34px] shrink-0 items-center gap-1.5 rounded-[3px] border px-3 text-xs font-semibold transition-colors disabled:opacity-45"
            style={{
              backgroundColor: favicon && canExport ? 'var(--navy-tint)' : 'var(--ground)',
              borderColor: favicon && canExport ? 'var(--navy-tint-text)' : 'var(--border-strong)',
              color: favicon && canExport ? 'var(--navy-tint-text)' : 'var(--text)',
            }}
          >
            <DownloadIcon className="h-3.5 w-3.5 shrink-0" />
            <span>{t.downloadBookmarksHtmlBtn}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
