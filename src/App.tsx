import { useCallback, useEffect, useRef, useState } from 'react'
import { BookmarkletBar } from './components/BookmarkletBar'
import { CodeEditor } from './components/CodeEditor'
import { CompressionMeter } from './components/CompressionMeter'
import { ExamplesDrawer } from './components/ExamplesDrawer'
import { Header } from './components/Header'
import { OutputPanel } from './components/OutputPanel'
import { buildHtmlSnippet, isBookmarkletUrl } from './core/bookmarklet'
import { minifierClient } from './core/minifierClient'
import { decodeShareHash, encodeShareHash } from './core/shareUrl'
import { DEFAULT_MINIFY_OPTIONS } from './core/types'
import type {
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
  const [options, setOptions] = useState<MinifyOptions>(DEFAULT_MINIFY_OPTIONS)
  const [activeTab, setActiveTab] = useState<OutputTab>('bookmarklet')
  const [result, setResult] = useState<CompileResult>(EMPTY_RESULT)
  const [isCompiling, setIsCompiling] = useState<boolean>(true)
  const [lastTrigger, setLastTrigger] = useState<CompileTrigger>('initial')
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false)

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
  const copyBookmarkletTimerRef = useRef<number | null>(null)
  const copyTabTimerRef = useRef<number | null>(null)
  const shareTimerRef = useRef<number | null>(null)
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
          setLoadedFromShare(true)
          setLastTrigger('share')
          const seq = ++compileSeqRef.current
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
        DEFAULT_MINIFY_OPTIONS,
      )
      if (!active || seq !== compileSeqRef.current) return
      setResult(compiled)
      setIsCompiling(false)
    }
    void init()
    return () => {
      active = false
    }
  }, [])

  // Keep HTML snippet title synchronized synchronously without re-running Terser
  const htmlSnippet = result.bookmarkletUrl
    ? buildHtmlSnippet(title, result.bookmarkletUrl)
    : ''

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
      if (debounceTimerRef.current !== null) window.clearTimeout(debounceTimerRef.current)
      if (copyBookmarkletTimerRef.current !== null) window.clearTimeout(copyBookmarkletTimerRef.current)
      if (copyTabTimerRef.current !== null) window.clearTimeout(copyTabTimerRef.current)
      if (shareTimerRef.current !== null) window.clearTimeout(shareTimerRef.current)
    }
  }, [])

  const handleCloseDrawer = useCallback(() => {
    setDrawerOpen(false)
    window.requestAnimationFrame(() => {
      document.getElementById('btn-examples-drawer')?.focus()
    })
  }, [])

  const handleToggleDrawer = useCallback(() => {
    if (drawerOpen) {
      handleCloseDrawer()
    } else {
      setDrawerOpen(true)
    }
  }, [drawerOpen, handleCloseDrawer])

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
    setOptions(DEFAULT_MINIFY_OPTIONS)
    setRunFeedback(null)
    setPasteFeedback(null)
    setDismissedReverseFor(null)
    setLoadedFromShare(false)
    scheduleCompile('', DEFAULT_MINIFY_OPTIONS, 'edit', true)
  }

  const handleLoadExample = (example: BookmarkletExample) => {
    setTitle(example.bookmarkletName)
    setCode(example.code)
    setOptions(DEFAULT_MINIFY_OPTIONS)
    setRunFeedback(null)
    setPasteFeedback(null)
    setDismissedReverseFor(null)
    setLoadedFromShare(false)
    titleRef.current = example.bookmarkletName
    scheduleCompile(example.code, DEFAULT_MINIFY_OPTIONS, 'example', true)
  }

  const handleSelectDrawerExample = (example: BookmarkletExample) => {
    handleLoadExample(example)
    handleCloseDrawer()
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
      if (copyBookmarkletTimerRef.current !== null) {
        window.clearTimeout(copyBookmarkletTimerRef.current)
      }
      copyBookmarkletTimerRef.current = window.setTimeout(() => setCopiedBookmarklet(false), 1800)
    }
  }

  const handleCopyOutput = async (tab: OutputTab, value: string) => {
    if (!value) return
    const ok = await copyToClipboard(value)
    if (ok) {
      setCopiedTab(tab)
      if (copyTabTimerRef.current !== null) {
        window.clearTimeout(copyTabTimerRef.current)
      }
      copyTabTimerRef.current = window.setTimeout(() => setCopiedTab(null), 1800)
    }
  }

  const handleDownloadMinJs = () => {
    if (!result.minifiedJs) return
    const safeName = (title.trim() || 'bookmarklet')
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-+|-+$/g, '')
    const blob = new Blob([result.minifiedJs], { type: 'application/javascript;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${safeName || 'script'}.min.js`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleShare = async () => {
    if (!code.trim()) return
    const hash = await encodeShareHash({ title, code, options })
    const shareUrl = `${window.location.origin}${window.location.pathname}${hash}`
    if (shareUrl.length > 32000) {
      setShareStatus('too-long')
      if (shareTimerRef.current !== null) window.clearTimeout(shareTimerRef.current)
      shareTimerRef.current = window.setTimeout(() => setShareStatus('idle'), 3500)
      return
    }
    window.history.replaceState(null, '', hash)
    const ok = await copyToClipboard(shareUrl)
    if (ok) {
      setShareStatus('copied')
      if (shareTimerRef.current !== null) window.clearTimeout(shareTimerRef.current)
      shareTimerRef.current = window.setTimeout(() => setShareStatus('idle'), 2000)
    }
  }

  const isEmpty = !code.trim()
  const showReverseBanner = isBookmarkletUrl(code) && dismissedReverseFor !== code

  return (
    <div className="flex min-h-dvh flex-col bg-[var(--ground)] text-[var(--text)] lg:h-dvh lg:overflow-hidden">
      <a href="#main-content" className="skip-link">
        {t.skipToMain}
      </a>

      <Header
        t={t}
        lang={lang}
        theme={theme}
        exampleCount={EXAMPLES.length}
        drawerOpen={drawerOpen}
        shareStatus={shareStatus}
        canShare={!isEmpty}
        onToggleDrawer={handleToggleDrawer}
        onToggleLang={() => setLang((prev) => (prev === 'vi' ? 'en' : 'vi'))}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        onShare={handleShare}
      />

      {loadedFromShare && (
        <div
          id="share-loaded-banner"
          role="status"
          className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] px-4 py-1.5 text-xs font-medium"
          style={{
            backgroundColor: 'var(--status-warn-bg)',
            color: 'var(--status-warn)',
          }}
        >
          <span>{t.shareLoadedBanner}</span>
          <button
            type="button"
            onClick={() => setLoadedFromShare(false)}
            className="inline-flex min-h-[44px] sm:min-h-[28px] items-center rounded-[3px] px-2 text-xs font-semibold underline"
            style={{ color: 'inherit' }}
          >
            {t.dismiss}
          </button>
        </div>
      )}

      {shareStatus === 'too-long' && (
        <div
          id="share-too-long-banner"
          role="alert"
          className="shrink-0 border-b border-[var(--border)] px-4 py-1.5 text-xs font-medium"
          style={{
            backgroundColor: 'var(--status-warn-bg)',
            color: 'var(--status-warn)',
          }}
        >
          {t.shareTooLong}
        </div>
      )}

      <main id="main-content" tabIndex={-1} className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-2">
        <div className="flex min-h-0 min-w-0 flex-col border-b border-[var(--border)] lg:border-r lg:border-b-0">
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
        </div>

        <div className="flex min-h-0 min-w-0 flex-col overflow-hidden">
          <BookmarkletBar
            title={title}
            bookmarkletUrl={result.bookmarkletUrl}
            isEmpty={isEmpty}
            hasError={Boolean(result.error)}
            copied={copiedBookmarklet}
            t={t}
            onTitleChange={setTitle}
            onCopyUrl={handleCopyBookmarklet}
          />

          <CompressionMeter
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
            isEmpty={isEmpty}
            isCompiling={isCompiling}
            error={result.error}
            copiedTab={copiedTab}
            t={t}
            onTabChange={setActiveTab}
            onCopy={handleCopyOutput}
            onDownloadMinJs={handleDownloadMinJs}
            onLoadStarter={() => handleLoadExample(EXAMPLES[0])}
          />
        </div>
      </main>

      <ExamplesDrawer
        open={drawerOpen}
        lang={lang}
        t={t}
        onClose={handleCloseDrawer}
        onLoadExample={handleSelectDrawerExample}
      />
    </div>
  )
}
