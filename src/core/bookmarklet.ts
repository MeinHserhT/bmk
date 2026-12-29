import { isValidPngDataUrl } from './favicon'
import type { EncodingMode, LengthStatus, MinifyOptions, WrapperMode } from './types'

const utf8Encoder = new TextEncoder()

export function getUtf8ByteLength(value: string): number {
  return utf8Encoder.encode(value).length
}

export function isBookmarkletUrl(input: string): boolean {
  return /^\s*javascript:/i.test(input)
}

function skipLeadingWhitespaceAndComments(code: string, start = 0): number {
  let i = start
  const len = code.length
  while (i < len) {
    const ch = code[i]
    if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r' || ch === '\uFEFF') {
      i++
      continue
    }
    if (ch === '/' && code[i + 1] === '/') {
      i += 2
      while (i < len && code[i] !== '\n' && code[i] !== '\r') i++
      continue
    }
    if (ch === '/' && code[i + 1] === '*') {
      i += 2
      while (i < len && !(code[i] === '*' && code[i + 1] === '/')) i++
      i = Math.min(len, i + 2)
      continue
    }
    break
  }
  return i
}

function findMatchingDelimiter(
  code: string,
  openIndex: number,
  openChar: string,
  closeChar: string,
): number {
  let depth = 0
  let i = openIndex
  const len = code.length

  while (i < len) {
    const ch = code[i]

    if (ch === '/' && code[i + 1] === '/') {
      i += 2
      while (i < len && code[i] !== '\n' && code[i] !== '\r') i++
      continue
    }
    if (ch === '/' && code[i + 1] === '*') {
      i += 2
      while (i < len && !(code[i] === '*' && code[i + 1] === '/')) i++
      i = Math.min(len, i + 2)
      continue
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      const quote = ch
      i++
      while (i < len) {
        if (code[i] === '\\') {
          i += 2
          continue
        }
        if (quote === '`' && code[i] === '$' && code[i + 1] === '{') {
          const exprEnd = findMatchingDelimiter(code, i + 1, '{', '}')
          if (exprEnd === -1) return -1
          i = exprEnd + 1
          continue
        }
        if (code[i] === quote) {
          i++
          break
        }
        i++
      }
      continue
    }

    if (ch === openChar) {
      depth++
    } else if (ch === closeChar) {
      depth--
      if (depth === 0) return i
    }
    i++
  }

  return -1
}

function stripTrailingSemicolonsAndWhitespace(code: string): string {
  return code.trim().replace(/;+\s*$/, '').trim()
}

/**
 * Checks whether the entire trimmed source is already a single self-invoking IIFE.
 * Avoids false positives on multi-statement code such as "(function(){a()})(); b();".
 */
export function detectAlreadyWrapped(code: string): boolean {
  const cleaned = stripTrailingSemicolonsAndWhitespace(code)
  if (!cleaned) return false

  let idx = skipLeadingWhitespaceAndComments(cleaned, 0)

  if (cleaned.startsWith('void', idx) && /[\s(]/.test(cleaned[idx + 4] ?? '')) {
    idx = skipLeadingWhitespaceAndComments(cleaned, idx + 4)
  } else if (cleaned[idx] === '!' || cleaned[idx] === '+' || cleaned[idx] === '-' || cleaned[idx] === '~') {
    idx = skipLeadingWhitespaceAndComments(cleaned, idx + 1)
  }

  // Case 1: !function(){...}() or void async function(){...}()
  if (
    cleaned.startsWith('function', idx) ||
    (cleaned.startsWith('async', idx) && /[\s(]/.test(cleaned[idx + 5] ?? ''))
  ) {
    const braceStart = cleaned.indexOf('{', idx)
    if (braceStart === -1) return false
    const braceEnd = findMatchingDelimiter(cleaned, braceStart, '{', '}')
    if (braceEnd === -1) return false
    const afterBrace = skipLeadingWhitespaceAndComments(cleaned, braceEnd + 1)
    if (cleaned[afterBrace] !== '(') return false
    const callEnd = findMatchingDelimiter(cleaned, afterBrace, '(', ')')
    if (callEnd === -1) return false
    const tail = skipLeadingWhitespaceAndComments(cleaned, callEnd + 1)
    return tail === cleaned.length
  }

  // Case 2: (function(){...})(), (function(){...}()), (()=>{...})(), (async()=>{...})()
  if (cleaned[idx] !== '(') return false
  const closeParen = findMatchingDelimiter(cleaned, idx, '(', ')')
  if (closeParen === -1) return false

  const inner = cleaned.slice(idx + 1, closeParen).trim()
  const isFnInside =
    /^(?:async\s+)?function\b/.test(inner) ||
    /^(?:async\s*)?\([^)]*\)\s*=>/.test(inner) ||
    /^(?:async\s+)?[A-Za-z_$][\w$]*\s*=>/.test(inner)

  if (!isFnInside) return false

  const afterParen = skipLeadingWhitespaceAndComments(cleaned, closeParen + 1)
  // Pattern: (function(){...})() or (()=>{...})()
  if (cleaned[afterParen] === '(') {
    const callEnd = findMatchingDelimiter(cleaned, afterParen, '(', ')')
    if (callEnd === -1) return false
    const tail = skipLeadingWhitespaceAndComments(cleaned, callEnd + 1)
    return tail === cleaned.length
  }

  // Pattern: (function(){...}()) or void((()=>{...})())
  if (afterParen === cleaned.length) {
    return /\)\s*$/.test(inner) && !/=>\s*\([^)]*\)$/.test(inner)
  }

  return false
}

/**
 * Lightweight token scanner detecting top-level `await` outside nested functions,
 * strings, template literals, and comments.
 */
export function hasTopLevelAwait(code: string): boolean {
  const len = code.length
  let i = 0
  let braceDepth = 0
  const functionBraceDepths: number[] = []
  let pendingFunctionBody = false
  let prevSignificantChar = ''

  const isIdentStart = (ch: string) => /[A-Za-z_$]/.test(ch)
  const isIdentPart = (ch: string) => /[A-Za-z0-9_$]/.test(ch)

  while (i < len) {
    const ch = code[i]

    if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') {
      i++
      continue
    }

    if (ch === '/' && code[i + 1] === '/') {
      i += 2
      while (i < len && code[i] !== '\n' && code[i] !== '\r') i++
      continue
    }
    if (ch === '/' && code[i + 1] === '*') {
      i += 2
      while (i < len && !(code[i] === '*' && code[i + 1] === '/')) i++
      i = Math.min(len, i + 2)
      continue
    }

    if (ch === "'" || ch === '"' || ch === '`') {
      const quote = ch
      i++
      while (i < len) {
        if (code[i] === '\\') {
          i += 2
          continue
        }
        if (quote === '`' && code[i] === '$' && code[i + 1] === '{') {
          const exprEnd = findMatchingDelimiter(code, i + 1, '{', '}')
          if (exprEnd === -1) break
          const innerExpr = code.slice(i + 2, exprEnd)
          if (functionBraceDepths.length === 0 && hasTopLevelAwait(innerExpr)) {
            return true
          }
          i = exprEnd + 1
          continue
        }
        if (code[i] === quote) {
          i++
          break
        }
        i++
      }
      prevSignificantChar = quote
      continue
    }

    if (ch === '=' && code[i + 1] === '>') {
      pendingFunctionBody = true
      i += 2
      prevSignificantChar = '>'
      continue
    }

    if (ch === '{') {
      braceDepth++
      if (pendingFunctionBody) {
        functionBraceDepths.push(braceDepth)
        pendingFunctionBody = false
      }
      prevSignificantChar = '{'
      i++
      continue
    }

    if (ch === '}') {
      if (
        functionBraceDepths.length > 0 &&
        functionBraceDepths[functionBraceDepths.length - 1] === braceDepth
      ) {
        functionBraceDepths.pop()
      }
      braceDepth = Math.max(0, braceDepth - 1)
      prevSignificantChar = '}'
      i++
      continue
    }

    if (pendingFunctionBody && ch === ';') {
      pendingFunctionBody = false
    }

    if (isIdentStart(ch)) {
      const start = i
      i++
      while (i < len && isIdentPart(code[i])) i++
      const word = code.slice(start, i)

      if (word === 'function') {
        pendingFunctionBody = true
      } else if (word === 'await' && functionBraceDepths.length === 0) {
        if (prevSignificantChar !== '.') {
          const nextIdx = skipLeadingWhitespaceAndComments(code, i)
          const nextCh = code[nextIdx]
          if (nextCh !== ':' && nextCh !== '=' && nextCh !== ',' && nextCh !== '}') {
            return true
          }
        }
      }

      prevSignificantChar = word[word.length - 1]
      continue
    }

    prevSignificantChar = ch
    i++
  }

  return false
}

export interface WrapSourceResult {
  wrapped: string
  detectedAsync: boolean
  alreadyWrapped: boolean
  effectiveWrapper: WrapperMode
}

export function wrapSource(
  code: string,
  options: Pick<MinifyOptions, 'wrapper' | 'ecma'>,
): WrapSourceResult {
  const trimmed = code.trim()
  if (!trimmed) {
    return {
      wrapped: '',
      detectedAsync: false,
      alreadyWrapped: false,
      effectiveWrapper: options.wrapper,
    }
  }

  const alreadyWrapped = detectAlreadyWrapped(trimmed)
  const detectedAsync = hasTopLevelAwait(trimmed)

  switch (options.wrapper) {
    case 'none':
      return {
        wrapped: trimmed,
        detectedAsync,
        alreadyWrapped,
        effectiveWrapper: 'none',
      }
    case 'iife':
      return {
        wrapped: `void (() => {\n${trimmed}\n})();`,
        detectedAsync,
        alreadyWrapped,
        effectiveWrapper: 'iife',
      }
    case 'async-iife':
      return {
        wrapped: `void (async () => {\n${trimmed}\n})();`,
        detectedAsync: true,
        alreadyWrapped,
        effectiveWrapper: 'async-iife',
      }
    case 'classic-iife':
      return {
        wrapped: `void (function () {\n${trimmed}\n})();`,
        detectedAsync,
        alreadyWrapped,
        effectiveWrapper: 'classic-iife',
      }
    case 'auto': {
      if (alreadyWrapped) {
        const startsWithVoidOrUnary = /^(?:void[\s(]|[!+~-])/.test(trimmed)
        return {
          wrapped: startsWithVoidOrUnary ? trimmed : `void ${trimmed}`,
          detectedAsync,
          alreadyWrapped: true,
          effectiveWrapper: 'auto',
        }
      }
      if (detectedAsync) {
        return {
          wrapped: `void (async () => {\n${trimmed}\n})();`,
          detectedAsync: true,
          alreadyWrapped: false,
          effectiveWrapper: 'async-iife',
        }
      }
      if (options.ecma === 5) {
        return {
          wrapped: `void (function () {\n${trimmed}\n})();`,
          detectedAsync: false,
          alreadyWrapped: false,
          effectiveWrapper: 'classic-iife',
        }
      }
      return {
        wrapped: `void (() => {\n${trimmed}\n})();`,
        detectedAsync: false,
        alreadyWrapped: false,
        effectiveWrapper: 'iife',
      }
    }
  }
}

export function encodeBookmarklet(code: string, mode: EncodingMode): string {
  const clean = code.trim()
  if (!clean) return ''

  switch (mode) {
    case 'compact':
      return `javascript:${encodeURI(clean).replace(/#/g, '%23')}`
    case 'full':
      return `javascript:${encodeURIComponent(clean)}`
    case 'raw':
      return `javascript:${clean.replace(/%/g, '%25').replace(/#/g, '%23')}`
  }
}

export function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

export function escapeHtmlText(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

export function buildHtmlSnippet(
  title: string,
  bookmarkletUrl: string,
  faviconDataUrl?: string,
): string {
  if (!bookmarkletUrl) return ''
  const label = title.trim() || 'Bookmarklet'
  const iconHtml = isValidPngDataUrl(faviconDataUrl)
    ? `<img src="${escapeHtmlAttr(faviconDataUrl)}" width="16" height="16" alt="" style="vertical-align:middle;margin-right:4px">`
    : ''
  return `<a href="${escapeHtmlAttr(bookmarkletUrl)}">${iconHtml}${escapeHtmlText(label)}</a>`
}

/**
 * Generates a Netscape Bookmark File 1 (.html) containing the bookmarklet and its
 * embedded PNG favicon (`ICON="data:image/png;base64,..."`) for browser import.
 */
export function buildNetscapeBookmarksHtml(
  title: string,
  bookmarkletUrl: string,
  faviconDataUrl?: string,
  addDateSec?: number,
): string {
  if (!bookmarkletUrl) return ''
  const label = title.trim() || 'Bookmarklet'
  const timestamp =
    typeof addDateSec === 'number' && Number.isFinite(addDateSec)
      ? Math.max(0, Math.floor(addDateSec))
      : Math.floor(Date.now() / 1000)
  const iconAttr = isValidPngDataUrl(faviconDataUrl)
    ? ` ICON="${escapeHtmlAttr(faviconDataUrl)}"`
    : ''

  return [
    '<!DOCTYPE NETSCAPE-Bookmark-file-1>',
    '<!-- This is an automatically generated file.',
    '     It will be read and overwritten.',
    '     DO NOT EDIT! -->',
    '<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">',
    '<TITLE>Bookmarks</TITLE>',
    '<H1>Bookmarks</H1>',
    '<DL><p>',
    `    <DT><A HREF="${escapeHtmlAttr(bookmarkletUrl)}" ADD_DATE="${timestamp}"${iconAttr}>${escapeHtmlText(label)}</A>`,
    '</DL><p>',
    '',
  ].join('\n')
}

export function classifyBookmarkletLength(bytes: number): LengthStatus {
  if (bytes >= 65536) return 'danger'
  if (bytes >= 2000) return 'caution'
  return 'safe'
}

function safeDecodeUri(encoded: string): string {
  try {
    return decodeURIComponent(encoded)
  } catch {
    return encoded.replace(/%[0-9A-Fa-f]{2}/g, (hex) => {
      try {
        return decodeURIComponent(hex)
      } catch {
        return hex
      }
    })
  }
}

/**
 * Strips `javascript:`, percent-decodes safely, and unwraps a single outer IIFE wrapper
 * if present so users can edit clean source code again.
 */
export function decodeBookmarkletUrl(input: string): string {
  let body = input.trim().replace(/^javascript:/i, '')
  body = safeDecodeUri(body).trim()
  const cleaned = stripTrailingSemicolonsAndWhitespace(body)

  if (!detectAlreadyWrapped(cleaned)) {
    return body
  }

  let idx = skipLeadingWhitespaceAndComments(cleaned, 0)
  if (cleaned.startsWith('void', idx) && /[\s(]/.test(cleaned[idx + 4] ?? '')) {
    idx = skipLeadingWhitespaceAndComments(cleaned, idx + 4)
  } else if (cleaned[idx] === '!' || cleaned[idx] === '+' || cleaned[idx] === '-' || cleaned[idx] === '~') {
    idx = skipLeadingWhitespaceAndComments(cleaned, idx + 1)
  }

  let fnExpr = cleaned.slice(idx)
  if (fnExpr.startsWith('(')) {
    const close = findMatchingDelimiter(fnExpr, 0, '(', ')')
    if (close !== -1) {
      fnExpr = fnExpr.slice(1, close).trim()
    }
  }

  const openBrace = fnExpr.indexOf('{')
  if (openBrace === -1) return body
  const closeBrace = findMatchingDelimiter(fnExpr, openBrace, '{', '}')
  if (closeBrace === -1) return body

  const unwrapped = fnExpr.slice(openBrace + 1, closeBrace).trim()
  return unwrapped || body
}
