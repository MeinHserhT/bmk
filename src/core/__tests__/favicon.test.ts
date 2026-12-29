import { describe, expect, it } from 'vitest'
import {
  FAVICON_COLOR_PRESETS,
  MAX_FAVICON_DATA_URL_CHARS,
  MAX_FAVICON_UPLOAD_BYTES,
  extractBadgeInitials,
  getRelativeLuminance,
  isValidPngDataUrl,
  limitBadgeText,
  pickContrastingTextColor,
  rasterizeImageFileToFavicon,
} from '../favicon'

const SAMPLE_PNG_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='

function contrastRatio(hexA: string, hexB: string): number {
  const lumA = getRelativeLuminance(hexA)
  const lumB = getRelativeLuminance(hexB)
  const lighter = Math.max(lumA, lumB)
  const darker = Math.min(lumA, lumB)
  return (lighter + 0.05) / (darker + 0.05)
}

describe('isValidPngDataUrl', () => {
  it('accepts valid base64 PNG data URLs within size limit', () => {
    expect(isValidPngDataUrl(SAMPLE_PNG_DATA_URL)).toBe(true)
  })

  it('rejects non-PNG data URLs, scripts, invalid base64, and oversized payloads', () => {
    expect(isValidPngDataUrl('')).toBe(false)
    expect(isValidPngDataUrl(undefined)).toBe(false)
    expect(isValidPngDataUrl('data:image/svg+xml;base64,PHN2Zz4=')).toBe(false)
    expect(isValidPngDataUrl('javascript:alert(1)')).toBe(false)
    expect(isValidPngDataUrl('data:image/png;base64,not valid!@#')).toBe(false)
    expect(
      isValidPngDataUrl('data:image/png;base64,' + 'A'.repeat(MAX_FAVICON_DATA_URL_CHARS)),
    ).toBe(false)
  })
})

describe('extractBadgeInitials & limitBadgeText', () => {
  it('extracts 1-2 uppercase initials from multi-word, single-word, and Unicode titles', () => {
    expect(extractBadgeInitials('Hello Page')).toBe('HP')
    expect(extractBadgeInitials('Copy MD Link')).toBe('CM')
    expect(extractBadgeInitials('bmk')).toBe('BM')
    expect(extractBadgeInitials('Đảo màu đêm')).toBe('ĐM')
    expect(extractBadgeInitials('copy-md/link')).toBe('CM')
    expect(extractBadgeInitials('   ')).toBe('BM')
  })

  it('limits text to 2 grapheme clusters without splitting surrogate pairs', () => {
    expect(limitBadgeText('ABCD')).toBe('AB')
    expect(limitBadgeText('  JS  ')).toBe('JS')
    expect(limitBadgeText('🚀🔥✨')).toBe('🚀🔥')
  })
})

describe('pickContrastingTextColor & preset contrast', () => {
  it('guarantees WCAG AA (>= 4.5:1) contrast for all curated favicon presets', () => {
    for (const preset of FAVICON_COLOR_PRESETS) {
      const fg = pickContrastingTextColor(preset.hex, 'auto')
      const ratio = contrastRatio(preset.hex, fg)
      expect(ratio, `Preset ${preset.id} (${preset.hex}) with ${fg}`).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('selects dark ink on light backgrounds and respects explicit overrides', () => {
    expect(pickContrastingTextColor('#F6F4EF', 'auto')).toBe('#181715')
    expect(pickContrastingTextColor('#FCD34D', 'auto')).toBe('#181715')
    expect(pickContrastingTextColor('#181715', 'auto')).toBe('#FFFFFF')
    expect(pickContrastingTextColor('#181715', 'dark')).toBe('#181715')
    expect(pickContrastingTextColor('#F6F4EF', 'light')).toBe('#FFFFFF')
  })
})

describe('rasterizeImageFileToFavicon validation', () => {
  it('rejects oversized uploads before attempting image decode', async () => {
    const oversized = new Blob([new Uint8Array(MAX_FAVICON_UPLOAD_BYTES + 1)], {
      type: 'image/png',
    })
    const res = await rasterizeImageFileToFavicon(oversized, 'huge.png')
    expect(res).toEqual({ ok: false, reason: 'too-large' })
  })

  it('rejects non-image files cleanly', async () => {
    const textBlob = new Blob(['console.log(1)'], { type: 'text/javascript' })
    const res = await rasterizeImageFileToFavicon(textBlob, 'script.js')
    expect(res).toEqual({ ok: false, reason: 'invalid-type' })
  })
})
