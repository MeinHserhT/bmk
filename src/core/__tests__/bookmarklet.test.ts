import { describe, expect, it } from 'vitest'
import {
  buildHtmlSnippet,
  buildNetscapeBookmarksHtml,
  classifyBookmarkletLength,
  decodeBookmarkletUrl,
  detectAlreadyWrapped,
  encodeBookmarklet,
  hasTopLevelAwait,
  isBookmarkletUrl,
  wrapSource,
} from '../bookmarklet'

describe('isBookmarkletUrl', () => {
  it('detects javascript: URLs case-insensitively with optional whitespace', () => {
    expect(isBookmarkletUrl('javascript:alert(1)')).toBe(true)
    expect(isBookmarkletUrl('  JAVASCRIPT:void(0)')).toBe(true)
    expect(isBookmarkletUrl('alert("javascript:foo")')).toBe(false)
    expect(isBookmarkletUrl('')).toBe(false)
  })
})

describe('detectAlreadyWrapped', () => {
  it('detects single IIFE wrappers accurately', () => {
    expect(detectAlreadyWrapped('(function(){ alert(1); })()')).toBe(true)
    expect(detectAlreadyWrapped('(function(){ alert(1); }())')).toBe(true)
    expect(detectAlreadyWrapped('(() => { alert(1); })();')).toBe(true)
    expect(detectAlreadyWrapped('void (async () => { await fetch("/"); })()')).toBe(true)
    expect(detectAlreadyWrapped('!function(){ alert(1); }()')).toBe(true)
  })

  it('does not falsely match multi-statement scripts starting with an IIFE', () => {
    expect(detectAlreadyWrapped('(function(){ a(); })(); b();')).toBe(false)
    expect(detectAlreadyWrapped('const x = (1 + 2); alert(x);')).toBe(false)
    expect(detectAlreadyWrapped('alert(1);')).toBe(false)
  })
})

describe('hasTopLevelAwait', () => {
  it('detects top-level await statements and for-await loops', () => {
    expect(hasTopLevelAwait('const r = await fetch("/");')).toBe(true)
    expect(hasTopLevelAwait('if (ok) { await navigator.clipboard.writeText("x"); }')).toBe(true)
    expect(hasTopLevelAwait('for await (const chunk of stream) { console.log(chunk); }')).toBe(true)
  })

  it('ignores await inside comments, strings, property names, and nested async functions', () => {
    expect(hasTopLevelAwait('// await fetch("/")\nalert(1);')).toBe(false)
    expect(hasTopLevelAwait('/* await x */ const s = "await me";')).toBe(false)
    expect(hasTopLevelAwait('const obj = { await: 1 }; obj.await;')).toBe(false)
    expect(hasTopLevelAwait('async function run() { await fetch("/"); } run();')).toBe(false)
    expect(hasTopLevelAwait('const run = async () => { await fetch("/"); }; run();')).toBe(false)
  })
})

describe('wrapSource', () => {
  it('auto-wraps standard JS in void arrow IIFE and ES5 in classic IIFE', () => {
    const es2020 = wrapSource('alert(1);', { wrapper: 'auto', ecma: 2020 })
    expect(es2020.wrapped).toContain('void (() => {')
    expect(es2020.detectedAsync).toBe(false)

    const es5 = wrapSource('alert(1);', { wrapper: 'auto', ecma: 5 })
    expect(es5.wrapped).toContain('void (function () {')
  })

  it('auto-wraps top-level await in void async IIFE', () => {
    const res = wrapSource('await fetch("/");', { wrapper: 'auto', ecma: 2020 })
    expect(res.detectedAsync).toBe(true)
    expect(res.wrapped).toContain('void (async () => {')
  })

  it('preserves already-wrapped IIFE and adds void guard when missing', () => {
    const res = wrapSource('(async () => { await fetch("/"); })()', {
      wrapper: 'auto',
      ecma: 2020,
    })
    expect(res.alreadyWrapped).toBe(true)
    expect(res.wrapped.startsWith('void (async')).toBe(true)
  })

  it('returns raw code when wrapper is none', () => {
    const res = wrapSource('alert(1);', { wrapper: 'none', ecma: 2020 })
    expect(res.wrapped).toBe('alert(1);')
  })
})

describe('encodeBookmarklet', () => {
  it('safely encodes # selectors, % modulo, quotes, and Unicode in compact mode', () => {
    const url = encodeBookmarklet('void(()=>{const el=document.querySelector("#app");alert(10%3+" Xin chào")})()', 'compact')
    expect(url.startsWith('javascript:')).toBe(true)
    expect(url).toContain('%23app')
    expect(url).toContain('10%253')
    expect(url).not.toContain(' ')
    expect(decodeURIComponent(url.slice('javascript:'.length))).toContain('#app')
    expect(decodeURIComponent(url.slice('javascript:'.length))).toContain('10%3')
    expect(decodeURIComponent(url.slice('javascript:'.length))).toContain('Xin chào')
  })

  it('fully encodes symbols in full mode and escapes %/# in raw mode', () => {
    const code = 'alert("#x", 5%2)'
    const full = encodeBookmarklet(code, 'full')
    expect(full).toBe(`javascript:${encodeURIComponent(code)}`)

    const raw = encodeBookmarklet(code, 'raw')
    expect(raw).toBe('javascript:alert("%23x", 5%252)')
  })
})

const SAMPLE_PNG_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='

describe('buildHtmlSnippet', () => {
  it('escapes HTML attributes and label text safely', () => {
    const html = buildHtmlSnippet('Test <"Script"> & Go', 'javascript:alert("hi&bye")')
    expect(html).toBe(
      '<a href="javascript:alert(&quot;hi&amp;bye&quot;)">Test &lt;"Script"&gt; &amp; Go</a>',
    )
  })

  it('embeds a 16x16 img tag when a valid PNG favicon is provided and ignores non-PNG values', () => {
    const withIcon = buildHtmlSnippet('Demo', 'javascript:void(0)', SAMPLE_PNG_DATA_URL)
    expect(withIcon).toBe(
      `<a href="javascript:void(0)"><img src="${SAMPLE_PNG_DATA_URL}" width="16" height="16" alt="" style="vertical-align:middle;margin-right:4px">Demo</a>`,
    )

    const withUnsafeIcon = buildHtmlSnippet(
      'Demo',
      'javascript:void(0)',
      'data:image/svg+xml;base64,PHN2Zz4=',
    )
    expect(withUnsafeIcon).toBe('<a href="javascript:void(0)">Demo</a>')
  })
})

describe('buildNetscapeBookmarksHtml', () => {
  it('generates Netscape Bookmark File 1 HTML with ICON attribute for valid PNG favicon', () => {
    const html = buildNetscapeBookmarksHtml(
      'Hello <Page>',
      'javascript:void(()=>{alert("ok")})()',
      SAMPLE_PNG_DATA_URL,
      1735457600,
    )
    expect(html).toContain('<!DOCTYPE NETSCAPE-Bookmark-file-1>')
    expect(html).toContain('<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">')
    expect(html).toContain(
      `<DT><A HREF="javascript:void(()=&gt;{alert(&quot;ok&quot;)})()" ADD_DATE="1735457600" ICON="${SAMPLE_PNG_DATA_URL}">Hello &lt;Page&gt;</A>`,
    )
  })

  it('omits ICON attribute when favicon is missing or non-PNG and returns empty string for empty URL', () => {
    const withoutIcon = buildNetscapeBookmarksHtml('No Icon', 'javascript:void(0)', undefined, 100)
    expect(withoutIcon).toContain('<DT><A HREF="javascript:void(0)" ADD_DATE="100">No Icon</A>')
    expect(withoutIcon).not.toContain('ICON=')

    const badIcon = buildNetscapeBookmarksHtml('Bad', 'javascript:void(0)', 'javascript:evil()', 100)
    expect(badIcon).not.toContain('ICON=')

    expect(buildNetscapeBookmarksHtml('Empty', '', SAMPLE_PNG_DATA_URL)).toBe('')
  })
})

describe('decodeBookmarkletUrl', () => {
  it('strips javascript:, percent-decodes, and unwraps outer IIFE', () => {
    const encoded = 'javascript:void(()%3D%3E%7Bconst%20x%3Ddocument.querySelector(%22%23main%22)%3Balert(x)%7D)()'
    expect(decodeBookmarkletUrl(encoded)).toBe('const x=document.querySelector("#main");alert(x)')
  })

  it('handles malformed percent sequences gracefully', () => {
    const raw = 'javascript:alert("100% ok")'
    expect(decodeBookmarkletUrl(raw)).toBe('alert("100% ok")')
  })
})

describe('classifyBookmarkletLength', () => {
  it('classifies browser length thresholds accurately', () => {
    expect(classifyBookmarkletLength(1999)).toBe('safe')
    expect(classifyBookmarkletLength(2000)).toBe('caution')
    expect(classifyBookmarkletLength(65535)).toBe('caution')
    expect(classifyBookmarkletLength(65536)).toBe('danger')
  })
})
