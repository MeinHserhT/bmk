import { useRef, useState } from 'react'
import type { ChangeEvent, ClipboardEvent, DragEvent, KeyboardEvent } from 'react'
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
  GlobeIcon,
  TrashIcon,
  UploadIcon,
} from './Icons'

interface FaviconPickerProps {
  title: string
  favicon: BookmarkletFavicon | null
  lang: Language
  t: Translations
  onChange: (next: BookmarkletFavicon | null) => void
}

function formatByteSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  return `${(bytes / 1024).toFixed(1)} KB`
}

export function FaviconPicker({ title, favicon, lang, t, onChange }: FaviconPickerProps) {
  const [badgeOpen, setBadgeOpen] = useState(false)
  const [draftBadgeConfig, setDraftBadgeConfig] = useState<FaviconBadgeConfig>(() => ({
    ...DEFAULT_BADGE_CONFIG,
    text: extractBadgeInitials(title),
  }))
  const [isProcessing, setIsProcessing] = useState(false)
  const [isDragOver, setIsDragOver] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const badgeConfig =
    favicon?.source === 'badge' && favicon.badge ? favicon.badge : draftBadgeConfig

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

  const handleToggleBadge = () => {
    const nextOpen = !badgeOpen
    setBadgeOpen(nextOpen)
    setErrorMsg(null)
    if (nextOpen && (!favicon || favicon.source !== 'badge')) {
      const initial: FaviconBadgeConfig = {
        ...badgeConfig,
        text: favicon ? badgeConfig.text : extractBadgeInitials(title),
      }
      applyBadgeConfig(initial)
    }
  }

  const handleDrawerKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.stopPropagation()
      setBadgeOpen(false)
    }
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
    <div
      id="favicon-dropzone"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onPaste={handleContainerPaste}
      className="mb-3.5 rounded-[8px] border p-3 transition-colors"
      style={{
        backgroundColor: isDragOver ? 'var(--accent-tint)' : 'var(--bg-canvas)',
        borderColor: isDragOver ? 'var(--accent)' : 'var(--border-default)',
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

      <div className="flex items-start gap-3">
        <div
          className="bmk-favicon-checker flex h-11 w-11 shrink-0 items-center justify-center rounded-[6px] border"
          style={{ borderColor: 'var(--border-strong)' }}
        >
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
            <GlobeIcon className="h-5 w-5" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
              {t.faviconLabel}
            </span>
            {favicon && (
              <span
                id="favicon-size-meta"
                className="font-mono text-[11px]"
                style={{ color: 'var(--text-secondary)' }}
              >
                {formatByteSize(faviconBytes)}
              </span>
            )}
          </div>

          <p
            role={isProcessing ? 'status' : undefined}
            className="mt-0.5 mb-0 text-xs leading-relaxed"
            style={{ color: 'var(--text-secondary)' }}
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
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          id="btn-favicon-upload"
          onClick={() => fileInputRef.current?.click()}
          disabled={isProcessing}
          className="inline-flex min-h-[44px] sm:min-h-[36px] items-center gap-1.5 rounded-[6px] border px-3 text-xs font-medium transition-colors disabled:opacity-45"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-strong)',
            color: 'var(--text-primary)',
          }}
        >
          <UploadIcon className="h-3.5 w-3.5 shrink-0" />
          <span>{t.faviconUploadBtn}</span>
        </button>

        <button
          type="button"
          id="btn-favicon-paste"
          onClick={handlePasteButton}
          disabled={isProcessing}
          className="inline-flex min-h-[44px] sm:min-h-[36px] items-center gap-1.5 rounded-[6px] border px-3 text-xs font-medium transition-colors disabled:opacity-45"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-strong)',
            color: 'var(--text-primary)',
          }}
        >
          <ClipboardIcon className="h-3.5 w-3.5 shrink-0" />
          <span>{t.faviconPasteBtn}</span>
        </button>

        <button
          type="button"
          id="btn-favicon-badge"
          aria-expanded={badgeOpen}
          aria-controls="favicon-badge-builder"
          onClick={handleToggleBadge}
          disabled={isProcessing}
          className="inline-flex min-h-[44px] sm:min-h-[36px] items-center gap-1.5 rounded-[6px] border px-3 text-xs font-medium transition-colors disabled:opacity-45"
          style={{
            backgroundColor: badgeOpen ? 'var(--accent-tint)' : 'var(--bg-surface)',
            borderColor: badgeOpen ? 'var(--accent)' : 'var(--border-strong)',
            color: badgeOpen ? 'var(--accent-tint-text)' : 'var(--text-primary)',
          }}
        >
          <BadgeIcon className="h-3.5 w-3.5 shrink-0" />
          <span>{badgeOpen ? t.faviconBadgeCloseBtn : t.faviconBadgeBtn}</span>
        </button>

        {favicon && (
          <button
            type="button"
            id="btn-favicon-remove"
            onClick={handleRemove}
            className="inline-flex min-h-[44px] sm:min-h-[36px] items-center gap-1.5 rounded-[6px] border px-3 text-xs font-medium transition-colors"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-secondary)',
            }}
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
          className="mt-2.5 flex items-start justify-between gap-2 rounded-[6px] border px-3 py-2 text-xs font-medium"
          style={{
            backgroundColor: 'var(--status-error-bg)',
            borderColor: 'var(--status-error)',
            color: 'var(--status-error)',
          }}
        >
          <div className="flex items-start gap-1.5">
            <AlertIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="shrink-0 rounded px-1.5 py-0.5 text-xs underline"
            style={{ color: 'inherit' }}
          >
            {t.dismiss}
          </button>
        </div>
      )}

      {badgeOpen && (
        <div
          id="favicon-badge-builder"
          onKeyDown={handleDrawerKeyDown}
          className="mt-3 rounded-[6px] border p-3"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-default)',
          }}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <div>
              <label
                htmlFor="favicon-badge-text"
                className="mb-1 block text-xs font-medium"
                style={{ color: 'var(--text-secondary)' }}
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
                className="min-h-[44px] sm:min-h-[38px] w-full rounded-[6px] border px-2.5 py-1.5 font-mono text-sm font-semibold"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            <div>
              <span
                className="mb-1 block text-xs font-medium"
                style={{ color: 'var(--text-secondary)' }}
              >
                {t.faviconBadgeShapeLabel}
              </span>
              <div role="group" aria-label={t.faviconBadgeShapeLabel} className="flex flex-wrap gap-1.5">
                {shapes.map((shape) => {
                  const active = badgeConfig.shape === shape.id
                  return (
                    <button
                      key={shape.id}
                      type="button"
                      id={`btn-favicon-shape-${shape.id}`}
                      aria-pressed={active}
                      onClick={() => applyBadgeConfig({ ...badgeConfig, shape: shape.id })}
                      className="inline-flex min-h-[44px] sm:min-h-[38px] flex-1 items-center justify-center rounded-[6px] border px-2.5 text-xs font-medium transition-colors"
                      style={{
                        backgroundColor: active ? 'var(--accent)' : 'var(--bg-canvas)',
                        borderColor: active ? 'var(--accent)' : 'var(--border-strong)',
                        color: active ? 'var(--accent-ink)' : 'var(--text-primary)',
                      }}
                    >
                      {shape.label}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="mt-3">
            <span
              className="mb-1.5 block text-xs font-medium"
              style={{ color: 'var(--text-secondary)' }}
            >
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
                    className="inline-flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-[6px] border transition-transform active:scale-95"
                    style={{
                      backgroundColor: preset.hex,
                      borderColor: selected ? 'var(--text-primary)' : 'var(--border-default)',
                      borderWidth: selected ? '2px' : '1px',
                      color: checkColor,
                    }}
                  >
                    {selected && <CheckIcon className="h-4 w-4" />}
                  </button>
                )
              })}

              <label
                htmlFor="favicon-badge-custom-color"
                className="inline-flex min-h-[44px] sm:min-h-[36px] items-center gap-1.5 rounded-[6px] border px-2 text-xs font-mono"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              >
                <input
                  id="favicon-badge-custom-color"
                  type="color"
                  value={badgeConfig.bgColor}
                  aria-label={t.faviconBadgeCustomColor}
                  onChange={(e) => applyBadgeConfig({ ...badgeConfig, bgColor: e.target.value })}
                  className="h-6 w-6 rounded border-0 bg-transparent p-0"
                />
                <span>{badgeConfig.bgColor.toUpperCase()}</span>
              </label>
            </div>
          </div>

          <div className="mt-3">
            <span
              className="mb-1.5 block text-xs font-medium"
              style={{ color: 'var(--text-secondary)' }}
            >
              {t.faviconBadgeFgLabel}
            </span>
            <div role="group" aria-label={t.faviconBadgeFgLabel} className="flex flex-wrap gap-1.5">
              {fgModes.map((mode) => {
                const active = badgeConfig.fgMode === mode.id
                return (
                  <button
                    key={mode.id}
                    type="button"
                    id={`btn-favicon-fg-${mode.id}`}
                    aria-pressed={active}
                    onClick={() => applyBadgeConfig({ ...badgeConfig, fgMode: mode.id })}
                    className="inline-flex min-h-[44px] sm:min-h-[34px] items-center rounded-[6px] border px-3 text-xs font-medium transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--accent-tint)' : 'var(--bg-canvas)',
                      borderColor: active ? 'var(--accent)' : 'var(--border-strong)',
                      color: active ? 'var(--accent-tint-text)' : 'var(--text-primary)',
                    }}
                  >
                    {mode.label}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
