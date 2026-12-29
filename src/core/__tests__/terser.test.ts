import { describe, expect, it } from 'vitest'
import { beautifyJavaScript, compileBookmarkletSource } from '../compileCore'
import { DEFAULT_MINIFY_OPTIONS } from '../types'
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
    const result = await compileBookmarkletSource(source, 'Demo', DEFAULT_MINIFY_OPTIONS)
    expect(result.ok).toBe(true)
    expect(result.bookmarkletBody).not.toContain('Single-line')
    expect(result.bookmarkletBody).not.toContain('Multi-line')
    expect(result.bookmarkletBody).not.toContain('veryLongVariableName')
    expect(result.bookmarkletBody.startsWith('void')).toBe(true)
    expect(result.bookmarkletUrl.startsWith('javascript:')).toBe(true)
    expect(result.metrics.savedPercent).toBeGreaterThan(40)
    expect(result.htmlSnippet).toContain('>Demo</a>')
  })

  it('auto-wraps top-level await in void async IIFE and compiles cleanly', async () => {
    const source = `
      const data = await navigator.clipboard.readText();
      alert(data);
    `
    const result = await compileBookmarkletSource(source, 'Async Demo', DEFAULT_MINIFY_OPTIONS)
    expect(result.ok).toBe(true)
    expect(result.metrics.detectedAsync).toBe(true)
    expect(result.bookmarkletBody).toMatch(/^void\s*\(async/)
    expect(result.minifiedJs).toContain('await')
  })

  it('supports modern ES2022 syntax (optional chaining, nullish coalescing) and dropConsole option', async () => {
    const source = `
      const value = window?.location?.hostname ?? "unknown";
      console.log("debug", value);
      alert(value);
    `
    const res = await compileBookmarkletSource(source, 'ES2022', {
      ...DEFAULT_MINIFY_OPTIONS,
      ecma: 2022,
      dropConsole: true,
    })
    expect(res.ok).toBe(true)
    expect(res.minifiedJs).not.toContain('console.log')
    expect(res.bookmarkletBody).not.toContain('console.log')
    expect(res.bookmarkletBody).toContain('alert')
  })

  it('preserves pure Toptal-style minified JS alongside wrapped bookmarklet output', async () => {
    const source = `const count = 1 + 2;\nwindow.__bmkCount = count;`
    const res = await compileBookmarkletSource(source, 'Pure', DEFAULT_MINIFY_OPTIONS)
    expect(res.ok).toBe(true)
    expect(res.minifiedJs).toBe('const count=3;window.__bmkCount=3;')
    expect(res.bookmarkletBody.startsWith('void')).toBe(true)
  })

  it('returns line-adjusted structured syntax errors on invalid JS', async () => {
    const source = `const a = 1;\nconst broken = ;\nalert(a);`
    const res = await compileBookmarkletSource(source, 'Broken', DEFAULT_MINIFY_OPTIONS)
    expect(res.ok).toBe(false)
    expect(res.error).toBeDefined()
    expect(res.error?.line).toBe(2)
    expect(res.bookmarkletUrl).toBe('')
  })

  it('beautifies an existing encoded javascript: bookmarklet back into readable JS', async () => {
    const url =
      'javascript:void(()%3D%3E%7Bconst%20e%3Ddocument.title%3Balert(%22Hi%20%22%2Be)%7D)()'
    const formatted = await beautifyJavaScript(url, true)
    expect(formatted.ok).toBe(true)
    expect(formatted.code).toContain('\n')
    expect(formatted.code).toContain('const e = document.title;')
    expect(formatted.code).toContain('alert("Hi " + e);')
  })

  it('compiles all 10 curated examples cleanly with zero errors', async () => {
    for (const example of EXAMPLES) {
      const res = await compileBookmarkletSource(
        example.code,
        example.bookmarkletName,
        DEFAULT_MINIFY_OPTIONS,
      )
      expect(res.ok, `Example "${example.id}" failed to compile: ${res.error?.message}`).toBe(true)
      expect(res.bookmarkletUrl.startsWith('javascript:')).toBe(true)
      expect(res.bookmarkletBody.startsWith('void')).toBe(true)
    }
  })
})
