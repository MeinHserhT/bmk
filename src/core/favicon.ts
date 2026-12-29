import type { FaviconBadgeConfig, FaviconFgMode } from './types'

export const FAVICON_SIZE = 32
export const MAX_FAVICON_UPLOAD_BYTES = 5 * 1024 * 1024
export const MAX_FAVICON_DATA_URL_CHARS = 16384

const PNG_DATA_URL_REGEX = /^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/
const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/
const IMAGE_EXT_REGEX = /\.(png|jpe?g|webp|gif|svg|ico|avif|bmp)$/i

export interface FaviconColorPreset {
  id: string
  hex: string
  label: { vi: string; en: string }
}

export const FAVICON_COLOR_PRESETS: FaviconColorPreset[] = [
  { id: 'navy', hex: '#0C2340', label: { vi: 'Xanh hải quân', en: 'Navy' } },
  { id: 'signal', hex: '#C41E2B', label: { vi: 'Đỏ tín hiệu', en: 'Signal Red' } },
  { id: 'forest', hex: '#13653E', label: { vi: 'Xanh lá đậm', en: 'Forest' } },
  { id: 'cobalt', hex: '#1D4ED8', label: { vi: 'Xanh coban', en: 'Cobalt' } },
  { id: 'amber', hex: '#92400E', label: { vi: 'Hổ phách', en: 'Amber' } },
  { id: 'slate', hex: '#475A73', label: { vi: 'Xám xanh', en: 'Slate' } },
  { id: 'ink', hex: '#0F1E33', label: { vi: 'Mực đen', en: 'Ink' } },
  { id: 'crimson', hex: '#7A111A', label: { vi: 'Đỏ sẫm', en: 'Crimson' } },
]

export const DEFAULT_BADGE_CONFIG: FaviconBadgeConfig = {
  text: 'BM',
  bgColor: '#0C2340',
  fgMode: 'auto',
  shape: 'rounded',
}

export function isValidPngDataUrl(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= MAX_FAVICON_DATA_URL_CHARS &&
    PNG_DATA_URL_REGEX.test(value)
  )
}

function splitGraphemes(input: string): string[] {
  const trimmed = input.trim()
  if (!trimmed) return []
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    return Array.from(segmenter.segment(trimmed), (entry) => entry.segment)
  }
  return Array.from(trimmed)
}

export function limitBadgeText(input: string): string {
  return splitGraphemes(input).slice(0, 2).join('')
}

export function extractBadgeInitials(title: string): string {
  const words = title
    .trim()
    .split(/[\s\-_/]+/)
    .filter(Boolean)

  if (words.length >= 2) {
    const first = splitGraphemes(words[0])[0] ?? ''
    const second = splitGraphemes(words[1])[0] ?? ''
    const joined = (first + second).toUpperCase()
    if (joined) return joined
  }

  if (words.length === 1) {
    const chars = splitGraphemes(words[0]).slice(0, 2).join('').toUpperCase()
    if (chars) return chars
  }

  return 'BM'
}

function channelRelativeLuminance(channelByte: number): number {
  const srgb = channelByte / 255
  return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4
}

export function getRelativeLuminance(hex: string): number {
  const normalized = HEX_COLOR_REGEX.test(hex) ? hex : '#181715'
  const r = parseInt(normalized.slice(1, 3), 16)
  const g = parseInt(normalized.slice(3, 5), 16)
  const b = parseInt(normalized.slice(5, 7), 16)
  return (
    0.2126 * channelRelativeLuminance(r) +
    0.7152 * channelRelativeLuminance(g) +
    0.0722 * channelRelativeLuminance(b)
  )
}

export function pickContrastingTextColor(
  bgHex: string,
  mode: FaviconFgMode = 'auto',
): '#FFFFFF' | '#181715' {
  if (mode === 'light') return '#FFFFFF'
  if (mode === 'dark') return '#181715'
  const bgLum = getRelativeLuminance(bgHex)
  const contrastWithWhite = (1.0 + 0.05) / (bgLum + 0.05)
  const darkLum = getRelativeLuminance('#181715')
  const contrastWithDark = (bgLum + 0.05) / (darkLum + 0.05)
  return contrastWithWhite >= contrastWithDark ? '#FFFFFF' : '#181715'
}

function traceRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.lineTo(x + width - radius, y)
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius)
  ctx.lineTo(x + width, y + height - radius)
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
  ctx.lineTo(x + radius, y + height)
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius)
  ctx.lineTo(x, y + radius)
  ctx.quadraticCurveTo(x, y, x + radius, y)
  ctx.closePath()
}

export function renderBadgeFaviconDataUrl(config: FaviconBadgeConfig): string {
  if (typeof document === 'undefined') return ''
  const canvas = document.createElement('canvas')
  canvas.width = FAVICON_SIZE
  canvas.height = FAVICON_SIZE
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''

  const bgColor = HEX_COLOR_REGEX.test(config.bgColor) ? config.bgColor : DEFAULT_BADGE_CONFIG.bgColor
  const fgColor = pickContrastingTextColor(bgColor, config.fgMode)
  const text = limitBadgeText(config.text) || 'BM'
  const graphemes = splitGraphemes(text)

  ctx.clearRect(0, 0, FAVICON_SIZE, FAVICON_SIZE)

  // Draw base shape
  if (config.shape === 'circle') {
    ctx.beginPath()
    ctx.arc(FAVICON_SIZE / 2, FAVICON_SIZE / 2, FAVICON_SIZE / 2, 0, Math.PI * 2)
    ctx.closePath()
  } else if (config.shape === 'rounded') {
    traceRoundedRect(ctx, 0, 0, FAVICON_SIZE, FAVICON_SIZE, 7)
  } else {
    ctx.beginPath()
    ctx.rect(0, 0, FAVICON_SIZE, FAVICON_SIZE)
  }
  ctx.fillStyle = bgColor
  ctx.fill()

  // Subtle 1px inner edge keeps very dark or very light icons legible on matching browser bars
  ctx.strokeStyle = fgColor === '#FFFFFF' ? 'rgba(255, 255, 255, 0.16)' : 'rgba(15, 30, 51, 0.18)'
  ctx.lineWidth = 1
  if (config.shape === 'circle') {
    ctx.beginPath()
    ctx.arc(FAVICON_SIZE / 2, FAVICON_SIZE / 2, FAVICON_SIZE / 2 - 0.5, 0, Math.PI * 2)
    ctx.stroke()
  } else if (config.shape === 'rounded') {
    traceRoundedRect(ctx, 0.5, 0.5, FAVICON_SIZE - 1, FAVICON_SIZE - 1, 6.5)
    ctx.stroke()
  } else {
    ctx.strokeRect(0.5, 0.5, FAVICON_SIZE - 1, FAVICON_SIZE - 1)
  }

  const fontSize = graphemes.length <= 1 ? 19 : 14
  ctx.fillStyle = fgColor
  ctx.font = `700 ${fontSize}px "Hanken Grotesk", system-ui, -apple-system, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, FAVICON_SIZE / 2, FAVICON_SIZE / 2 + 1)

  const dataUrl = canvas.toDataURL('image/png')
  return isValidPngDataUrl(dataUrl) ? dataUrl : ''
}

export type RasterizeErrorReason = 'invalid-type' | 'too-large' | 'decode-failed'

export type RasterizeFaviconResult =
  | { ok: true; dataUrl: string }
  | { ok: false; reason: RasterizeErrorReason }

function isSupportedImageFile(blob: Blob, fileName?: string): boolean {
  if (blob.type && blob.type.startsWith('image/')) return true
  if (fileName && IMAGE_EXT_REGEX.test(fileName)) return true
  return false
}

// Ensures SVGs without explicit width/height attributes still rasterize reliably in Canvas.
async function normalizeSvgBlobIfNeeded(blob: Blob, fileName?: string): Promise<Blob> {
  const isSvg = blob.type === 'image/svg+xml' || Boolean(fileName && /\.svg$/i.test(fileName))
  if (!isSvg) return blob

  const text = await blob.text()
  const svgTagMatch = text.match(/<svg\b[^>]*>/i)
  if (!svgTagMatch) return blob

  const openTag = svgTagMatch[0]
  const hasWidth = /\bwidth\s*=/i.test(openTag)
  const hasHeight = /\bheight\s*=/i.test(openTag)
  if (hasWidth && hasHeight) return new Blob([text], { type: 'image/svg+xml' })

  const injected = openTag.replace(
    /<svg\b/i,
    `<svg${hasWidth ? '' : ' width="64"'}${hasHeight ? '' : ' height="64"'}`,
  )
  const patched = text.replace(openTag, injected)
  return new Blob([patched], { type: 'image/svg+xml' })
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Image decode failed'))
    img.src = src
  })
}

export async function rasterizeImageFileToFavicon(
  file: Blob,
  fileName?: string,
): Promise<RasterizeFaviconResult> {
  if (file.size > MAX_FAVICON_UPLOAD_BYTES) {
    return { ok: false, reason: 'too-large' }
  }
  if (!isSupportedImageFile(file, fileName)) {
    return { ok: false, reason: 'invalid-type' }
  }

  let objectUrl: string | null = null
  try {
    const prepared = await normalizeSvgBlobIfNeeded(file, fileName)
    objectUrl = URL.createObjectURL(prepared)
    const img = await loadImageElement(objectUrl)
    const srcW = img.naturalWidth || img.width
    const srcH = img.naturalHeight || img.height
    if (!srcW || !srcH) {
      return { ok: false, reason: 'decode-failed' }
    }

    const canvas = document.createElement('canvas')
    canvas.width = FAVICON_SIZE
    canvas.height = FAVICON_SIZE
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      return { ok: false, reason: 'decode-failed' }
    }

    ctx.clearRect(0, 0, FAVICON_SIZE, FAVICON_SIZE)
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'

    // Preserve aspect ratio centered within the 32x32 favicon canvas
    const scale = Math.min(FAVICON_SIZE / srcW, FAVICON_SIZE / srcH)
    const drawW = Math.max(1, Math.round(srcW * scale))
    const drawH = Math.max(1, Math.round(srcH * scale))
    const offsetX = Math.floor((FAVICON_SIZE - drawW) / 2)
    const offsetY = Math.floor((FAVICON_SIZE - drawH) / 2)

    ctx.drawImage(img, offsetX, offsetY, drawW, drawH)

    const dataUrl = canvas.toDataURL('image/png')
    if (!isValidPngDataUrl(dataUrl)) {
      return { ok: false, reason: 'decode-failed' }
    }

    return { ok: true, dataUrl }
  } catch {
    return { ok: false, reason: 'decode-failed' }
  } finally {
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl)
    }
  }
}
