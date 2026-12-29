import { describe, expect, it } from 'vitest'
import { decodeShareHash, encodeShareHash } from '../shareUrl'
import { DEFAULT_MINIFY_OPTIONS } from '../types'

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

  it('returns null cleanly for invalid or corrupted hashes', async () => {
    expect(await decodeShareHash('')).toBeNull()
    expect(await decodeShareHash('#examples')).toBeNull()
    expect(await decodeShareHash('#bmk=invalid!!!')).toBeNull()
    expect(await decodeShareHash('#bmk=z.notvaliddeflate')).toBeNull()
  })
})
