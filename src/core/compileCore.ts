import { minify } from 'terser'
import type { CompressOptions, FormatOptions, MinifyOptions as TerserOptions } from 'terser'
import {
  buildHtmlSnippet,
  classifyBookmarkletLength,
  decodeBookmarkletUrl,
  encodeBookmarklet,
  getUtf8ByteLength,
  wrapSource,
} from './bookmarklet'
import type { CompileError, CompileMetrics, CompileResult, MinifyOptions } from './types'

function extractTerserError(err: unknown): CompileError {
  if (err && typeof err === 'object') {
    const e = err as { message?: string; line?: number; col?: number }
    return {
      message: e.message || 'Syntax error while parsing JavaScript',
      line: typeof e.line === 'number' ? e.line : undefined,
      col: typeof e.col === 'number' ? e.col : undefined,
    }
  }
  return {
    message: typeof err === 'string' ? err : 'Unexpected error while minifying JavaScript',
  }
}

function buildTerserConfig(options: MinifyOptions, preserveExpressionValue: boolean): TerserOptions {
  const compress: boolean | CompressOptions = options.compress
    ? {
        ecma: options.ecma,
        dead_code: true,
        drop_console: options.dropConsole,
        evaluate: true,
        unused: true,
        booleans_as_integers: false,
        passes: 2,
        negate_iife: false,
        expression: preserveExpressionValue,
      }
    : false

  const format: FormatOptions = {
    ecma: options.ecma,
    comments: options.stripComments ? false : 'all',
    ascii_only: false,
  }

  return {
    ecma: options.ecma,
    compress,
    mangle: options.mangle,
    format,
  }
}

function stripTrailingSemicolon(code: string): string {
  return code.trim().replace(/;+$/, '')
}

function emptyMetrics(): CompileMetrics {
  return {
    rawBytes: 0,
    minifiedBytes: 0,
    bookmarkletBytes: 0,
    savedPercent: 0,
    durationMs: 0,
    detectedAsync: false,
    alreadyWrapped: false,
    lengthStatus: 'safe',
  }
}

export async function compileBookmarkletSource(
  source: string,
  title: string,
  options: MinifyOptions,
): Promise<CompileResult> {
  const start = performance.now()
  const rawBytes = getUtf8ByteLength(source)

  if (!source.trim()) {
    return {
      ok: true,
      minifiedJs: '',
      bookmarkletBody: '',
      bookmarkletUrl: '',
      htmlSnippet: '',
      metrics: emptyMetrics(),
    }
  }

  let wrapInfo = wrapSource(source, options)
  const bookmarkletTerserConfig = buildTerserConfig(options, options.wrapper !== 'none')
  const pureTerserConfig = buildTerserConfig(options, false)

  try {
    // 1. Compile the bookmarklet payload first (retains exact syntax feedback on source).
    let bookmarkletOutput: string
    try {
      const res = await minify(wrapInfo.wrapped, bookmarkletTerserConfig)
      bookmarkletOutput = stripTrailingSemicolon(res.code ?? '')
    } catch (firstErr) {
      // Fallback: if user wrote top-level `await` in a pattern our fast scanner missed
      // and wrapper is `auto`, retry with async-iife cleanly.
      const parsedErr = extractTerserError(firstErr)
      if (
        options.wrapper === 'auto' &&
        !wrapInfo.detectedAsync &&
        /await/i.test(parsedErr.message)
      ) {
        wrapInfo = wrapSource(source, { ...options, wrapper: 'async-iife' })
        const retryRes = await minify(wrapInfo.wrapped, bookmarkletTerserConfig)
        bookmarkletOutput = stripTrailingSemicolon(retryRes.code ?? '')
      } else {
        // Adjust line number if we prepended the wrapper line (`void (() => {\n...`).
        const wrapperPrependedLine =
          options.wrapper !== 'none' && !(options.wrapper === 'auto' && wrapInfo.alreadyWrapped)
        const adjustedLine =
          wrapperPrependedLine && typeof parsedErr.line === 'number' && parsedErr.line > 1
            ? parsedErr.line - 1
            : parsedErr.line
        return {
          ok: false,
          minifiedJs: '',
          bookmarkletBody: '',
          bookmarkletUrl: '',
          htmlSnippet: '',
          metrics: {
            ...emptyMetrics(),
            rawBytes,
            durationMs: Math.max(0, Math.round((performance.now() - start) * 10) / 10),
            detectedAsync: wrapInfo.detectedAsync,
            alreadyWrapped: wrapInfo.alreadyWrapped,
          },
          error: {
            ...parsedErr,
            line: adjustedLine,
          },
        }
      }
    }

    // Safety guard: ensure wrapped bookmarklets always evaluate to undefined so browsers
    // never overwrite the active page DOM with a returned value or "[object Promise]".
    if (
      options.wrapper !== 'none' &&
      bookmarkletOutput &&
      !/^void[\s(]/.test(bookmarkletOutput)
    ) {
      bookmarkletOutput = `void ${bookmarkletOutput}`
    }

    // 2. Compile pure Toptal-style minified JS of the raw source.
    let pureMinifiedJs: string
    if (options.wrapper === 'none') {
      pureMinifiedJs = bookmarkletOutput
    } else {
      try {
        const pureRes = await minify(source.trim(), pureTerserConfig)
        pureMinifiedJs = (pureRes.code ?? '').trim()
      } catch {
        // Valid inside function scope (e.g. top-level await or top-level return):
        // fall back to the compiled bookmarklet body as the pure minified output.
        pureMinifiedJs = bookmarkletOutput
      }
    }

    const bookmarkletUrl = encodeBookmarklet(bookmarkletOutput, options.encoding)
    const htmlSnippet = buildHtmlSnippet(title, bookmarkletUrl)
    const minifiedBytes = getUtf8ByteLength(pureMinifiedJs || bookmarkletOutput)
    const bookmarkletBytes = getUtf8ByteLength(bookmarkletUrl)
    const savedPercent =
      rawBytes > 0 ? Math.round(((rawBytes - minifiedBytes) / rawBytes) * 1000) / 10 : 0
    const durationMs = Math.max(0, Math.round((performance.now() - start) * 10) / 10)

    return {
      ok: true,
      minifiedJs: pureMinifiedJs,
      bookmarkletBody: bookmarkletOutput,
      bookmarkletUrl,
      htmlSnippet,
      metrics: {
        rawBytes,
        minifiedBytes,
        bookmarkletBytes,
        savedPercent,
        durationMs,
        detectedAsync: wrapInfo.detectedAsync,
        alreadyWrapped: wrapInfo.alreadyWrapped,
        lengthStatus: classifyBookmarkletLength(bookmarkletBytes),
      },
    }
  } catch (err) {
    return {
      ok: false,
      minifiedJs: '',
      bookmarkletBody: '',
      bookmarkletUrl: '',
      htmlSnippet: '',
      metrics: {
        ...emptyMetrics(),
        rawBytes,
        durationMs: Math.max(0, Math.round((performance.now() - start) * 10) / 10),
        detectedAsync: wrapInfo.detectedAsync,
        alreadyWrapped: wrapInfo.alreadyWrapped,
      },
      error: extractTerserError(err),
    }
  }
}

export async function beautifyJavaScript(
  input: string,
  decodeIfBookmarklet = false,
): Promise<{ ok: boolean; code: string; error?: string }> {
  const prepared = decodeIfBookmarklet ? decodeBookmarkletUrl(input) : input.trim()
  if (!prepared) {
    return { ok: true, code: '' }
  }

  const beautifyOptions: TerserOptions = {
    compress: false,
    mangle: false,
    format: {
      beautify: true,
      indent_level: 2,
      comments: 'all',
      semicolons: true,
    },
  }

  try {
    const res = await minify(prepared, beautifyOptions)
    return { ok: true, code: (res.code ?? prepared).trim() }
  } catch {
    // Retry wrapped in an async IIFE if top-level await or return exists, then unwrap.
    try {
      const wrappedRes = await minify(`async function __bmk__() {\n${prepared}\n}`, beautifyOptions)
      const formatted = wrappedRes.code ?? ''
      const match = formatted.match(/^async function __bmk__\(\)\s*\{\n([\s\S]*)\n\}$/)
      if (match) {
        const dedented = match[1].replace(/^  /gm, '')
        return { ok: true, code: dedented.trim() }
      }
    } catch {
      // Return best-effort decoded text if unparseable
    }
    return {
      ok: decodeIfBookmarklet,
      code: prepared,
      error: 'Could not format JavaScript due to syntax error',
    }
  }
}
