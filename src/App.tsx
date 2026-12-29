import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BookmarkletCard } from './components/BookmarkletCard'
import { CodeEditor } from './components/CodeEditor'
import { ExamplesGallery } from './components/ExamplesGallery'
import { Header } from './components/Header'
import { MetricsBar } from './components/MetricsBar'
import { OptionsPanel } from './components/OptionsPanel'
import { OutputPanel } from './components/OutputPanel'
import {
  buildHtmlSnippet,
  buildNetscapeBookmarksHtml,
  isBookmarkletUrl,
} from './core/bookmarklet'
import { minifierClient } from './core/minifierClient'
import { decodeShareHash, encodeShareHash } from './core/shareUrl'
import { DEFAULT_MINIFY_OPTIONS } from './core/types'
import type {
  BookmarkletFavicon,
  CompileResult,
  CompileTrigger,
  Language,
  MinifyOptions,
  OutputTab,
  ThemeMode,
} from './core/types'
import { EXAMPLES } from './data/examples'
import type { BookmarkletExample } from './data/examples'
import { TRANSLATIONS } from './i18n/translations'

const STORAGE_THEME_KEY = 'bmk-theme'
const STORAGE_LANG_KEY = 'bmk-lang'
const STORAGE_OPTIONS_KEY = 'bmk-options'

function getInitialTheme(): ThemeMode {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.getAttribute('data-theme')
    if (attr === 'dark' || attr === 'light') return attr
  }
  try {
    const saved = localStorage.getItem(STORAGE_THEME_KEY)
    if (saved === 'dark' || saved === 'light') return saved
  } catch {
    // ignore storage failures
  }
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark'
  }
  return 'light'
}

function getInitialLanguage(): Language {
  try {
    const saved = localStorage.getItem(STORAGE_LANG_KEY)
    if (saved === 'vi' || saved === 'en') return saved
  } catch {
    // ignore storage failures
  }
  return 'vi'
}

function getInitialOptions(): MinifyOptions {
  try {
    const raw = localStorage.getItem(STORAGE_OPTIONS_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<MinifyOptions>
      return { ...DEFAULT_MINIFY_OPTIONS, ...parsed }
    }
  } catch {
    // ignore invalid persisted options
  }
  return { ...DEFAULT_MINIFY_OPTIONS }
}

const INITIAL_EXAMPLE = EXAMPLES[0]

const EMPTY_RESULT: CompileResult = {
  ok: true,
  minifiedJs: '',
  bookmarkletBody: '',
  bookmarkletUrl: '',
  htmlSnippet: '',
  metrics: {
    rawBytes: 0,
    minifiedBytes: 0,
    bookmarkletBytes: 0,
    savedPercent: 0,
    durationMs: 0,
    detectedAsync: false,
    alreadyWrapped: false,
    lengthStatus: 'safe',
  },
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme)
  const [lang, setLang] = useState<Language>(getInitialLanguage)
  const [title, setTitle] = useState<string>(INITIAL_EXAMPLE.bookmarkletName)
  const [code, setCode] = useState<string>(INITIAL_EXAMPLE.code)
  const [favicon, setFavicon] = useState<BookmarkletFavicon | null>(null)
  const [options, setOptions] = useState<MinifyOptions>(getInitialOptions)
  const [activeTab, setActiveTab] = useState<OutputTab>('bookmarklet')
  const [result, setResult] = useState<CompileResult>(EMPTY_RESULT)
  const [isCompiling, setIsCompiling] = useState<boolean>(true)
  const [lastTrigger, setLastTrigger] = useState<CompileTrigger>('initial')

  const [dismissedReverseFor, setDismissedReverseFor] = useState<string | null>(null)
  const [copiedBookmarklet, setCopiedBookmarklet] = useState<boolean>(false)
  const [copiedTab, setCopiedTab] = useState<OutputTab | null>(null)
  const [shareStatus, setShareStatus] = useState<'idle' | 'copied' | 'too-long'>('idle')
  const [loadedFromShare, setLoadedFromShare] = useState<boolean>(false)
  const [runFeedback, setRunFeedback] = useState<{ kind: 'ok' | 'error'; message: string } | null>(
    null,
  )
  const [pasteFeedback, setPasteFeedback] = useState<string | null>(null)

  const compileSeqRef = useRef(0)
  const debounceTimerRef = useRef<number | null>(null)
  const titleRef = useRef(title)

  const t = TRANSLATIONS[lang]

  useEffect(() => {
    titleRef.current = title
  }, [title])

  // Sync theme to document root & localStorage
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme)
    } catch {
      // ignore
    }
  }, [theme])

  // Sync language to <html lang> & localStorage
  useEffect(() => {
    document.documentElement.lang = lang
    try {
      localStorage.setItem(STORAGE_LANG_KEY, lang)
    } catch {
      // ignore
    }
  }, [lang])

  // Persist user minifier options
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_OPTIONS_KEY, JSON.stringify(options))
    } catch {
      // ignore
    }
  }, [options])

  const executeCompile = useCallback(
    (source: string, currentTitle: string, currentOptions: MinifyOptions, trigger: CompileTrigger) => {
      const seq = ++compileSeqRef.current
      setLastTrigger(trigger)

      if (!source.trim()) {
        setIsCompiling(false)
        setResult(EMPTY_RESULT)
        return
      }

      setIsCompiling(true)
      minifierClient.compile(source, currentTitle, currentOptions).then((compiled) => {
        if (seq !== compileSeqRef.current) return
        setResult(compiled)
        setIsCompiling(false)
      })
    },
    [],
  )

  // Hydrate shared URL hash on mount (never auto-executes shared scripts)
  useEffect(() => {
    let active = true
    const init = async () => {
      const hash = window.location.hash
      if (hash.startsWith('#bmk=')) {
        const shared = await decodeShareHash(hash)
        if (!active) return
        if (shared) {
          setTitle(shared.title)
          setCode(shared.code)
          setOptions(shared.options)
          setFavicon(shared.favicon ? { dataUrl: shared.favicon, source: 'upload' } : null)
          setLoadedFromShare(true)
          const seq = ++compileSeqRef.current
          setLastTrigger('share')
          const compiled = await minifierClient.compile(shared.code, shared.title, shared.options)
          if (!active || seq !== compileSeqRef.current) return
          setResult(compiled)
          setIsCompiling(false)
          return
        }
      }
      const seq = ++compileSeqRef.current
      const compiled = await minifierClient.compile(
        INITIAL_EXAMPLE.code,
        INITIAL_EXAMPLE.bookmarkletName,
        options,
      )
      if (!active || seq !== compileSeqRef.current) return
      setResult(compiled)
      setIsCompiling(false)
    }
    void init()
    return () => {
      active = false
    }
    // Intentionally run once on mount to check URL hash hydration.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Keep HTML snippet and Netscape Bookmarks HTML synchronized without re-running Terser
  const faviconDataUrl = favicon?.dataUrl
  const htmlSnippet = result.bookmarkletUrl
    ? buildHtmlSnippet(title, result.bookmarkletUrl, faviconDataUrl)
    : ''
  const bookmarksHtml = useMemo(
    () =>
      result.bookmarkletUrl
        ? buildNetscapeBookmarksHtml(title, result.bookmarkletUrl, faviconDataUrl)
        : '',
    [title, result.bookmarkletUrl, faviconDataUrl],
  )

  const scheduleCompile = useCallback(
    (nextCode: string, nextOptions: MinifyOptions, trigger: CompileTrigger, immediate: boolean) => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current)
        debounceTimerRef.current = null
      }
      if (immediate) {
        executeCompile(nextCode, titleRef.current, nextOptions, trigger)
      } else {
        setIsCompiling(Boolean(nextCode.trim()))
        debounceTimerRef.current = window.setTimeout(() => {
          executeCompile(nextCode, titleRef.current, nextOptions, trigger)
        }, 220)
      }
    },
    [executeCompile],
  )

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current)
      }
    }
  }, [])

  const handleCodeChange = useCallback(
    (nextCode: string, source: 'paste' | 'edit') => {
      setCode(nextCode)
      setPasteFeedback(null)
      setRunFeedback(null)
      if (!isBookmarkletUrl(nextCode)) {
        setDismissedReverseFor(null)
      }
      // Paste runs Terser immediately (0ms debounce); typing uses a 220ms debounce.
      scheduleCompile(nextCode, options, source, source === 'paste')
    },
    [options, scheduleCompile],
  )

  const handleOptionsChange = useCallback(
    (nextOptions: MinifyOptions) => {
      setOptions(nextOptions)
      scheduleCompile(code, nextOptions, 'options', true)
    },
    [code, scheduleCompile],
  )

  const handlePasteButton = async () => {
    setPasteFeedback(null)
    try {
      const clip = await navigator.clipboard.readText()
      if (clip) {
        handleCodeChange(clip, 'paste')
      }
    } catch {
      setPasteFeedback(t.pasteFailed)
    }
  }

  const handleFormat = async () => {
    if (!code.trim()) return
    const formatted = await minifierClient.beautify(code)
    if (formatted.ok && formatted.code) {
      setCode(formatted.code)
      setDismissedReverseFor(null)
      scheduleCompile(formatted.code, options, 'edit', true)
    }
  }

  const handleReverseDecode = async () => {
    if (!code.trim()) return
    const decoded = await minifierClient.beautify(code)
    if (decoded.code) {
      setCode(decoded.code)
      setDismissedReverseFor(null)
      scheduleCompile(decoded.code, options, 'paste', true)
    }
  }

  const handleRunCode = () => {
    if (!code.trim() || result.error) return
    setRunFeedback(null)
    try {
      const executable = result.bookmarkletBody || code
      const fn = new Function(executable)
      fn()
      setRunFeedback({ kind: 'ok', message: t.runSuccess })
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      setRunFeedback({ kind: 'error', message: `${t.runErrorPrefix} ${msg}` })
    }
  }

  const handleClear = () => {
    setCode('')
    setRunFeedback(null)
    setPasteFeedback(null)
    setDismissedReverseFor(null)
    scheduleCompile('', options, 'edit', true)
  }

  const handleLoadExample = (example: BookmarkletExample) => {
    setTitle(example.bookmarkletName)
    setCode(example.code)
    setRunFeedback(null)
    setPasteFeedback(null)
    setDismissedReverseFor(null)
    setLoadedFromShare(false)
    titleRef.current = example.bookmarkletName
    scheduleCompile(example.code, options, 'example', true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const copyToClipboard = async (text: string): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      try {
        const helper = document.createElement('textarea')
        helper.value = text
        helper.style.position = 'fixed'
        helper.style.opacity = '0'
        document.body.appendChild(helper)
        helper.select()
        document.execCommand('copy')
        document.body.removeChild(helper)
        return true
      } catch {
        return false
      }
    }
  }

  const handleCopyBookmarklet = async () => {
    if (!result.bookmarkletUrl) return
    const ok = await copyToClipboard(result.bookmarkletUrl)
    if (ok) {
      setCopiedBookmarklet(true)
      window.setTimeout(() => setCopiedBookmarklet(false), 1800)
    }
  }

  const handleCopyOutput = async (tab: OutputTab, value: string) => {
    if (!value) return
    const ok = await copyToClipboard(value)
    if (ok) {
      setCopiedTab(tab)
      window.setTimeout(() => setCopiedTab(null), 1800)
    }
  }

  const getSafeFileStem = (fallback: string) => {
    const cleaned = (title.trim() || fallback)
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-+|-+$/g, '')
    return cleaned || fallback
  }

  const triggerDownload = (content: string, mimeType: string, fileName: string) => {
    const blob = new Blob([content], { type: mimeType })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = fileName
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleDownloadMinJs = () => {
    if (!result.minifiedJs) return
    triggerDownload(
      result.minifiedJs,
      'application/javascript;charset=utf-8',
      `${getSafeFileStem('script')}.min.js`,
    )
  }

  const handleDownloadBookmarksHtml = () => {
    if (!bookmarksHtml) return
    triggerDownload(
      bookmarksHtml,
      'text/html;charset=utf-8',
      `${getSafeFileStem('bookmarklet')}-bookmarks.html`,
    )
  }

  const handleShare = async () => {
    if (!code.trim()) return
    const hash = await encodeShareHash({ title, code, options, favicon: faviconDataUrl })
    const shareUrl = `${window.location.origin}${window.location.pathname}${hash}`
    if (shareUrl.length > 32000) {
      setShareStatus('too-long')
      window.setTimeout(() => setShareStatus('idle'), 3500)
      return
    }
    window.history.replaceState(null, '', hash)
    const ok = await copyToClipboard(shareUrl)
    if (ok) {
      setShareStatus('copied')
      window.setTimeout(() => setShareStatus('idle'), 2000)
    }
  }

  const isEmpty = !code.trim()
  const showReverseBanner = isBookmarkletUrl(code) && dismissedReverseFor !== code

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main-content" className="skip-link">
        {t.skipToMain}
      </a>

      <Header
        t={t}
        lang={lang}
        theme={theme}
        shareStatus={shareStatus}
        canShare={!isEmpty}
        onToggleLang={() => setLang((prev) => (prev === 'vi' ? 'en' : 'vi'))}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        onShare={handleShare}
      />

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-[1360px] flex-1 px-4 pt-5 pb-12 sm:px-6"
      >
        {loadedFromShare && (
          <div
            id="share-loaded-banner"
            role="status"
            className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-[8px] border px-4 py-2.5 text-xs font-medium"
            style={{
              backgroundColor: 'var(--status-warning-bg)',
              borderColor: 'var(--status-warning)',
              color: 'var(--status-warning)',
            }}
          >
            <span>{t.shareLoadedBanner}</span>
            <button
              type="button"
              onClick={() => setLoadedFromShare(false)}
              className="rounded px-2 py-1 text-xs font-semibold underline"
              style={{ color: 'inherit' }}
            >
              {t.dismiss}
            </button>
          </div>
        )}

        {shareStatus === 'too-long' && (
          <div
            role="alert"
            className="mb-4 rounded-[8px] border px-4 py-2.5 text-xs font-medium"
            style={{
              backgroundColor: 'var(--status-warning-bg)',
              borderColor: 'var(--status-warning)',
              color: 'var(--status-warning)',
            }}
          >
            {t.shareTooLong}
          </div>
        )}

        {/* Developer Workbench: 1-column mobile/tablet, asymmetric 2-column desktop */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-start">
          <div className="flex min-w-0 flex-col gap-4">
            <CodeEditor
              value={code}
              theme={theme}
              t={t}
              error={result.error}
              showReverseBanner={showReverseBanner}
              runFeedback={runFeedback}
              pasteFeedback={pasteFeedback}
              canRun={!isEmpty && !result.error}
              canFormat={!isEmpty}
              onChange={handleCodeChange}
              onPasteButton={handlePasteButton}
              onFormat={handleFormat}
              onRunCode={handleRunCode}
              onClear={handleClear}
              onReverseDecode={handleReverseDecode}
              onDismissReverse={() => setDismissedReverseFor(code)}
              onDismissRunFeedback={() => setRunFeedback(null)}
            />

            <OptionsPanel options={options} t={t} onChange={handleOptionsChange} />
          </div>

          <div className="flex min-w-0 flex-col gap-4">
            <BookmarkletCard
              title={title}
              bookmarkletUrl={result.bookmarkletUrl}
              favicon={favicon}
              lang={lang}
              isEmpty={isEmpty}
              hasError={Boolean(result.error)}
              copied={copiedBookmarklet}
              t={t}
              onTitleChange={setTitle}
              onFaviconChange={setFavicon}
              onCopyUrl={handleCopyBookmarklet}
              onDownloadBookmarksHtml={handleDownloadBookmarksHtml}
            />

            <MetricsBar
              metrics={result.metrics}
              isCompiling={isCompiling}
              hasError={Boolean(result.error)}
              isEmpty={isEmpty}
              lastTrigger={lastTrigger}
              t={t}
            />

            <OutputPanel
              activeTab={activeTab}
              bookmarkletUrl={result.bookmarkletUrl}
              minifiedJs={result.minifiedJs}
              htmlSnippet={htmlSnippet}
              bookmarksHtml={bookmarksHtml}
              isEmpty={isEmpty}
              isCompiling={isCompiling}
              error={result.error}
              copiedTab={copiedTab}
              t={t}
              onTabChange={setActiveTab}
              onCopy={handleCopyOutput}
              onDownloadMinJs={handleDownloadMinJs}
              onDownloadBookmarksHtml={handleDownloadBookmarksHtml}
              onLoadStarter={() => handleLoadExample(EXAMPLES[0])}
            />
          </div>
        </div>

        <ExamplesGallery lang={lang} t={t} onLoadExample={handleLoadExample} />
      </main>

      <footer
        className="border-t py-6 text-xs"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-default)',
          color: 'var(--text-secondary)',
        }}
      >
        <div className="mx-auto flex max-w-[1360px] flex-col gap-2 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="m-0">{t.footerNote}</p>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="https://github.com/MeinHserhT/bmk"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
              style={{ color: 'var(--text-primary)' }}
            >
              MeinHserhT/bmk
            </a>
            <a
              href="https://caiorss.github.io/bookmarklet-maker/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
              style={{ color: 'var(--text-secondary)' }}
            >
              {t.footerInspiredBy}
            </a>
            <a
              href="https://terser.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
              style={{ color: 'var(--text-secondary)' }}
            >
              {t.footerPoweredBy}
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
