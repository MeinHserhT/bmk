import { describe, expect, it } from 'vitest'
import { decodeShareHash, encodeShareHash } from '../shareUrl'
import { DEFAULT_MINIFY_OPTIONS } from '../types'

const SAMPLE_PNG_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='

describe('shareUrl hash codec', () => {
  it('round-trips title, Unicode JS code, and minifier options through compressed URL hash', async () => {
    const original = {
      title: 'Tiện ích Tiếng Việt',
      code: '// Xin chào\nconst msg = "Thử nghiệm 100% #ok";\nalert(msg);',
      options: {
        ...DEFAULT_MINIFY_OPTIONS,
        encoding: 'full' as const,
        dropConsole: true,
        ecma: 2022 as const,
      },
    }

    const hash = await encodeShareHash(original)
    expect(hash.startsWith('#bmk=')).toBe(true)

    const decoded = await decodeShareHash(hash)
    expect(decoded).toEqual(original)
  })

  it('round-trips a validated PNG favicon and strips invalid non-PNG values', async () => {
    const withIcon = {
      title: 'Icon Demo',
      code: 'alert(1);',
      options: DEFAULT_MINIFY_OPTIONS,
      favicon: SAMPLE_PNG_DATA_URL,
    }
    const hash = await encodeShareHash(withIcon)
    const decoded = await decodeShareHash(hash)
    expect(decoded).toEqual(withIcon)

    const withUnsafeIcon = {
      title: 'Unsafe Icon',
      code: 'alert(1);',
      options: DEFAULT_MINIFY_OPTIONS,
      favicon: 'data:image/svg+xml;base64,PHN2Zz4=',
    }
    const sanitizedHash = await encodeShareHash(withUnsafeIcon)
    const decodedSanitized = await decodeShareHash(sanitizedHash)
    expect(decodedSanitized?.favicon).toBeUndefined()
  })

  it('returns null cleanly for invalid or corrupted hashes', async () => {
    expect(await decodeShareHash('')).toBeNull()
    expect(await decodeShareHash('#examples')).toBeNull()
    expect(await decodeShareHash('#bmk=invalid!!!')).toBeNull()
    expect(await decodeShareHash('#bmk=z.notvaliddeflate')).toBeNull()
  })
})
