import { describe, expect, it } from 'vitest'
import { decodeShareHash, encodeShareHash } from '../shareUrl'

const SAMPLE_PNG_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='

describe('shareUrl hash codec', () => {
  it('round-trips title and Unicode JS code through compressed URL hash without options', async () => {
    const original = {
      title: 'Tiện ích Tiếng Việt',
      code: '// Xin chào\nconst msg = "Thử nghiệm 100% #ok";\nalert(msg);',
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
      favicon: SAMPLE_PNG_DATA_URL,
    }
    const hash = await encodeShareHash(withIcon)
    const decoded = await decodeShareHash(hash)
    expect(decoded).toEqual(withIcon)

    const withUnsafeIcon = {
      title: 'Unsafe Icon',
      code: 'alert(1);',
      favicon: 'data:image/svg+xml;base64,PHN2Zz4=',
    }
    const sanitizedHash = await encodeShareHash(withUnsafeIcon)
    const decodedSanitized = await decodeShareHash(sanitizedHash)
    expect(decodedSanitized?.favicon).toBeUndefined()
  })

  it('decodes legacy #bmk= hashes containing an o options field by ignoring o', async () => {
    const legacyPayload = JSON.stringify({
      t: 'Legacy Bookmarklet',
      c: 'console.log("hi");',
      o: {
        wrapper: 'none',
        encoding: 'full',
        mangle: false,
        compress: false,
        dropConsole: true,
        stripComments: false,
        ecma: 5,
      },
      f: SAMPLE_PNG_DATA_URL,
    })
    const base64Url = btoa(legacyPayload)
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '')

    const decoded = await decodeShareHash(`#bmk=r.${base64Url}`)
    expect(decoded).toEqual({
      title: 'Legacy Bookmarklet',
      code: 'console.log("hi");',
      favicon: SAMPLE_PNG_DATA_URL,
    })
    expect('options' in (decoded ?? {})).toBe(false)
  })

  it('returns null cleanly for invalid or corrupted hashes', async () => {
    expect(await decodeShareHash('')).toBeNull()
    expect(await decodeShareHash('#examples')).toBeNull()
    expect(await decodeShareHash('#bmk=invalid!!!')).toBeNull()
    expect(await decodeShareHash('#bmk=z.notvaliddeflate')).toBeNull()
  })
})
