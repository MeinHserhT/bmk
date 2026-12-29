import { describe, expect, it } from 'vitest'
import { beautifyJavaScript, compileBookmarkletSource } from '../compileCore'
import { EXAMPLES } from '../../data/examples'

describe('compileBookmarkletSource (Terser 5)', () => {
  it('strips single-line and block comments, mangles variables, and reports byte savings', async () => {
    const source = `
      // Single-line comment that breaks naive bookmarklet makers
      /* Multi-line block comment */
      const veryLongVariableName = document.title;
      const anotherLongVariable = window.location.href;
      alert(veryLongVariableName + " - " + anotherLongVariable);
    `
    const result = await compileBookmarkletSource(source)
    expect(result.ok).toBe(true)
    expect(result.bookmarkletBody).not.toContain('Single-line')
    expect(result.bookmarkletBody).not.toContain('Multi-line')
    expect(result.bookmarkletBody).not.toContain('veryLongVariableName')
    expect(result.bookmarkletBody.startsWith('void')).toBe(true)
    expect(result.bookmarkletUrl.startsWith('javascript:')).toBe(true)
    expect(result.metrics.savedPercent).toBeGreaterThan(40)
  })

  it('auto-wraps top-level await in void async IIFE and compiles cleanly', async () => {
    const source = `
      const data = await navigator.clipboard.readText();
      alert(data);
    `
    const result = await compileBookmarkletSource(source)
    expect(result.ok).toBe(true)
    expect(result.metrics.detectedAsync).toBe(true)
    expect(result.bookmarkletBody).toMatch(/^void\s*\(async/)
    expect(result.minifiedJs).toContain('await')
  })

  it('supports modern ES2020 syntax (optional chaining, nullish coalescing) by default', async () => {
    const source = `
      const value = window?.location?.hostname ?? "unknown";
      alert(value);
    `
    const res = await compileBookmarkletSource(source)
    expect(res.ok).toBe(true)
    expect(res.minifiedJs).toContain('?.')
    expect(res.minifiedJs).toContain('??')
    expect(res.bookmarkletBody).toContain('alert')
  })

  it('preserves pure Toptal-style minified JS alongside wrapped bookmarklet output', async () => {
    const source = `const count = 1 + 2;\nwindow.__bmkCount = count;`
    const res = await compileBookmarkletSource(source)
    expect(res.ok).toBe(true)
    expect(res.minifiedJs).toBe('const count=3;window.__bmkCount=3;')
    expect(res.bookmarkletBody.startsWith('void')).toBe(true)
  })

  it('returns line-adjusted structured syntax errors on invalid JS', async () => {
    const source = `const a = 1;\nconst broken = ;\nalert(a);`
    const res = await compileBookmarkletSource(source)
    expect(res.ok).toBe(false)
    expect(res.error).toBeDefined()
    expect(res.error?.line).toBe(2)
    expect(res.bookmarkletUrl).toBe('')
  })

  it('adjusts syntax error line number when the async-IIFE fallback retry fails', async () => {
    const source = [
      'const f = () => 1',
      'if (ok) {',
      '  for await (const a of b) {',
      '    const broken = ;',
      '  }',
      '}',
    ].join('\n')
    const res = await compileBookmarkletSource(source)
    expect(res.ok).toBe(false)
    expect(res.metrics.detectedAsync).toBe(true)
    expect(res.error?.line).toBe(4)
  })

  it('beautifies an existing encoded javascript: bookmarklet back into readable JS', async () => {
    const url =
      'javascript:void(()%3D%3E%7Bconst%20e%3Ddocument.title%3Balert(%22Hi%20%22%2Be)%7D)()'
    const formatted = await beautifyJavaScript(url)
    expect(formatted.ok).toBe(true)
    expect(formatted.code).toContain('\n')
    expect(formatted.code).toContain('const e = document.title;')
    expect(formatted.code).toContain('alert("Hi " + e);')
  })

  it('formats plain JS without percent-decoding %XX tokens or stripping outer IIFEs', async () => {
    const withPercent = 'const re = /%20/g; alert("a%20b".replace(re, " "));'
    const resPercent = await beautifyJavaScript(withPercent)
    expect(resPercent.ok).toBe(true)
    expect(resPercent.code).toContain('/%20/g')
    expect(resPercent.code).toContain('"a%20b"')

    const withQuoteEscape = 'const s = "a%22b"; alert(s);'
    const resQuote = await beautifyJavaScript(withQuoteEscape)
    expect(resQuote.ok).toBe(true)
    expect(resQuote.code).toContain('"a%22b"')

    const withIife = '(function(){const x=1;alert(x)})();'
    const resIife = await beautifyJavaScript(withIife)
    expect(resIife.ok).toBe(true)
    expect(resIife.code).toMatch(/^\(function\s*\(\)/)
  })

  it('returns ok:false for unparseable plain JS and ok:true best-effort decode for malformed javascript: URLs', async () => {
    const brokenPlain = await beautifyJavaScript('const broken = ;')
    expect(brokenPlain.ok).toBe(false)
    expect(brokenPlain.code).toBe('const broken = ;')

    const brokenBmk = await beautifyJavaScript('javascript:const%20broken%20%3D%20%3B')
    expect(brokenBmk.ok).toBe(true)
    expect(brokenBmk.code).toBe('const broken = ;')
  })

  it('compiles all 10 curated examples cleanly with zero errors', async () => {
    for (const example of EXAMPLES) {
      const res = await compileBookmarkletSource(example.code)
      expect(res.ok, `Example "${example.id}" failed to compile: ${res.error?.message}`).toBe(true)
      expect(res.bookmarkletUrl.startsWith('javascript:')).toBe(true)
      expect(res.bookmarkletBody.startsWith('void')).toBe(true)
    }
  })
})
