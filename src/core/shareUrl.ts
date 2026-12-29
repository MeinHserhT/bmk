import { isValidPngDataUrl } from './favicon'
import { DEFAULT_MINIFY_OPTIONS } from './types'
import type { EncodingMode, MinifyOptions, WrapperMode } from './types'

export interface SharedState {
  title: string
  code: string
  options: MinifyOptions
  favicon?: string
}

const HASH_PREFIX = '#bmk='

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = ''
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function base64UrlToBytes(input: string): Uint8Array {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/')
  const padLen = (4 - (normalized.length % 4)) % 4
  const padded = normalized + '='.repeat(padLen)
  const binary = atob(padded)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

async function compressDeflateRaw(data: Uint8Array): Promise<Uint8Array> {
  const bytes = new Uint8Array(data)
  const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'))
  const buffer = await new Response(stream).arrayBuffer()
  return new Uint8Array(buffer)
}

async function decompressDeflateRaw(data: Uint8Array): Promise<Uint8Array> {
  const bytes = new Uint8Array(data)
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))
  const buffer = await new Response(stream).arrayBuffer()
  return new Uint8Array(buffer)
}

function sanitizeOptions(raw: Partial<MinifyOptions> | undefined): MinifyOptions {
  const validWrappers: WrapperMode[] = ['auto', 'iife', 'async-iife', 'classic-iife', 'none']
  const validEncodings: EncodingMode[] = ['compact', 'full', 'raw']
  const validEcma = [5, 2020, 2022] as const

  return {
    wrapper: raw?.wrapper && validWrappers.includes(raw.wrapper) ? raw.wrapper : DEFAULT_MINIFY_OPTIONS.wrapper,
    encoding: raw?.encoding && validEncodings.includes(raw.encoding) ? raw.encoding : DEFAULT_MINIFY_OPTIONS.encoding,
    mangle: typeof raw?.mangle === 'boolean' ? raw.mangle : DEFAULT_MINIFY_OPTIONS.mangle,
    compress: typeof raw?.compress === 'boolean' ? raw.compress : DEFAULT_MINIFY_OPTIONS.compress,
    dropConsole: typeof raw?.dropConsole === 'boolean' ? raw.dropConsole : DEFAULT_MINIFY_OPTIONS.dropConsole,
    stripComments:
      typeof raw?.stripComments === 'boolean' ? raw.stripComments : DEFAULT_MINIFY_OPTIONS.stripComments,
    ecma: raw?.ecma && validEcma.includes(raw.ecma) ? raw.ecma : DEFAULT_MINIFY_OPTIONS.ecma,
  }
}

export async function encodeShareHash(state: SharedState): Promise<string> {
  const payloadObj: {
    t: string
    c: string
    o: MinifyOptions
    f?: string
  } = {
    t: state.title,
    c: state.code,
    o: state.options,
  }
  if (isValidPngDataUrl(state.favicon)) {
    payloadObj.f = state.favicon
  }

  const payload = JSON.stringify(payloadObj)
  const rawBytes = new TextEncoder().encode(payload)

  if (typeof CompressionStream !== 'undefined') {
    try {
      const compressed = await compressDeflateRaw(rawBytes)
      return `${HASH_PREFIX}z.${bytesToBase64Url(compressed)}`
    } catch {
      // Fall back to uncompressed base64url
    }
  }

  return `${HASH_PREFIX}r.${bytesToBase64Url(rawBytes)}`
}

export async function decodeShareHash(hash: string): Promise<SharedState | null> {
  if (!hash || !hash.startsWith(HASH_PREFIX)) return null

  const token = hash.slice(HASH_PREFIX.length)
  if (!token) return null

  try {
    let jsonText: string

    if (token.startsWith('z.')) {
      if (typeof DecompressionStream === 'undefined') return null
      const compressed = base64UrlToBytes(token.slice(2))
      const raw = await decompressDeflateRaw(compressed)
      jsonText = new TextDecoder().decode(raw)
    } else if (token.startsWith('r.')) {
      const raw = base64UrlToBytes(token.slice(2))
      jsonText = new TextDecoder().decode(raw)
    } else {
      return null
    }

    const parsed = JSON.parse(jsonText) as {
      t?: unknown
      c?: unknown
      o?: Partial<MinifyOptions>
      f?: unknown
    }

    if (typeof parsed.c !== 'string') return null

    const decoded: SharedState = {
      title: typeof parsed.t === 'string' ? parsed.t : 'Bookmarklet',
      code: parsed.c,
      options: sanitizeOptions(parsed.o),
    }

    if (isValidPngDataUrl(parsed.f)) {
      decoded.favicon = parsed.f
    }

    return decoded
  } catch {
    return null
  }
}
