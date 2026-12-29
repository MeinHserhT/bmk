import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BookmarkletBar } from './components/BookmarkletBar'
import { CodeEditor } from './components/CodeEditor'
import { CompressionMeter } from './components/CompressionMeter'
import { ExamplesDrawer } from './components/ExamplesDrawer'
import { FaviconPicker } from './components/FaviconPicker'
import { Header } from './components/Header'
import { OutputPanel } from './components/OutputPanel'
import {
  buildHtmlSnippet,
  buildNetscapeBookmarksHtml,
  isBookmarkletUrl,
} from './core/bookmarklet'
import { minifierClient } from './core/minifierClient'
import { decodeShareHash, encodeShareHash } from './core/shareUrl'
import type {
  BookmarkletFavicon,
  CompileResult,
  Language,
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
  metrics: {
    rawBytes: 0,
    minifiedBytes: 0,
    bookmarkletBytes: 0,
    savedPercent: 0,
    durationMs: 0,
    detectedAsync: false,
    lengthStatus: 'safe',
  },
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme)
  const [lang, setLang] = useState<Language>(getInitialLanguage)
  const [title, setTitle] = useState<string>(INITIAL_EXAMPLE.bookmarkletName)
  const [code, setCode] = useState<string>(INITIAL_EXAMPLE.code)
  const [favicon, setFavicon] = useState<BookmarkletFavicon | null>(null)
  const [activeTab, setActiveTab] = useState<OutputTab>('bookmarklet')
  const [result, setResult] = useState<CompileResult>(EMPTY_RESULT)
  const [isCompiling, setIsCompiling] = useState<boolean>(true)
  const [lastTriggerIsPaste, setLastTriggerIsPaste] = useState<boolean>(false)
  const [activeModal, setActiveModal] = useState<'examples' | 'favicon' | null>(null)

  const [dismissedReverseFor, setDismissedReverseFor] = useState<string | null>(null)
  const [copiedTarget, setCopiedTarget] = useState<OutputTab | 'bar' | null>(null)
  const [shareStatus, setShareStatus] = useState<'idle' | 'copied' | 'too-long'>('idle')
  const [loadedFromShare, setLoadedFromShare] = useState<boolean>(false)
  const [runFeedback, setRunFeedback] = useState<{ kind: 'ok' | 'error'; message: string } | null>(
    null,
  )
  const [pasteFeedback, setPasteFeedback] = useState<string | null>(null)

  const compileSeqRef = useRef(0)
  const debounceTimerRef = useRef<number | null>(null)
  const copyTimerRef = useRef<number | null>(null)
  const shareTimerRef = useRef<number | null>(null)

  const t = TRANSLATIONS[lang]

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

  const executeCompile = useCallback((source: string, isPaste: boolean) => {
    const seq = ++compileSeqRef.current
    setLastTriggerIsPaste(isPaste)

    if (!source.trim()) {
      setIsCompiling(false)
      setResult(EMPTY_RESULT)
      return
    }

    setIsCompiling(true)
    minifierClient.compile(source).then((compiled) => {
      if (seq !== compileSeqRef.current) return
      setResult(compiled)
      setIsCompiling(false)
    })

    return () => {
      if (seq === compileSeqRef.current) compileSeqRef.current++
    }
  }, [])

  // Hydrate shared URL hash on mount (never auto-executes shared scripts)
  useEffect(() => {
    let active = true
    let cancelCompile: (() => void) | undefined
    const init = async () => {
      const hash = window.location.hash
      if (hash.startsWith('#bmk=')) {
        const shared = await decodeShareHash(hash)
        if (!active) return
        if (shared) {
          setTitle(shared.title)
          setCode(shared.code)
          setFavicon(shared.favicon ? { dataUrl: shared.favicon, source: 'upload' } : null)
          setLoadedFromShare(true)
          cancelCompile = executeCompile(shared.code, false)
          return
        }
      }
      cancelCompile = executeCompile(INITIAL_EXAMPLE.code, false)
    }
    void init()
    return () => {
      active = false
      cancelCompile?.()
    }
  }, [executeCompile])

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

  const scheduleCompile = (nextCode: string, isPaste: boolean, immediate: boolean) => {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current)
      debounceTimerRef.current = null
    }
    if (immediate) {
      executeCompile(nextCode, isPaste)
    } else {
      setIsCompiling(Boolean(nextCode.trim()))
      debounceTimerRef.current = window.setTimeout(() => {
        executeCompile(nextCode, isPaste)
      }, 220)
    }
  }

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current !== null) window.clearTimeout(debounceTimerRef.current)
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current)
      if (shareTimerRef.current !== null) window.clearTimeout(shareTimerRef.current)
    }
  }, [])

  const closeModal = (triggerId: string) => {
    setActiveModal(null)
    window.requestAnimationFrame(() => {
      document.getElementById(triggerId)?.focus()
    })
  }

  const toggleModal = (modal: 'examples' | 'favicon', triggerId: string) => {
    if (activeModal === modal) {
      closeModal(triggerId)
    } else {
      setActiveModal(modal)
    }
  }

  const handleCodeChange = (nextCode: string, source: 'paste' | 'edit') => {
    setCode(nextCode)
    setPasteFeedback(null)
    setRunFeedback(null)
    if (!isBookmarkletUrl(nextCode)) {
      setDismissedReverseFor(null)
    }
    const isPaste = source === 'paste'
    // Paste runs Terser immediately (0ms debounce); typing uses a 220ms debounce.
    scheduleCompile(nextCode, isPaste, isPaste)
  }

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

  const beautifyCode = async (isPaste: boolean) => {
    if (!code.trim()) return
    const res = await minifierClient.beautify(code)
    if (res.ok && res.code) {
      setCode(res.code)
      setDismissedReverseFor(null)
      scheduleCompile(res.code, isPaste, true)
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
    setLoadedFromShare(false)
    scheduleCompile('', false, true)
  }

  const handleLoadExample = (example: BookmarkletExample) => {
    setTitle(example.bookmarkletName)
    setCode(example.code)
    setRunFeedback(null)
    setPasteFeedback(null)
    setDismissedReverseFor(null)
    setLoadedFromShare(false)
    scheduleCompile(example.code, false, true)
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

  const handleCopy = async (target: OutputTab | 'bar', value: string) => {
    if (!value) return
    const ok = await copyToClipboard(value)
    if (ok) {
      setCopiedTarget(target)
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
      copyTimerRef.current = window.setTimeout(() => setCopiedTarget(null), 1800)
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
    const hash = await encodeShareHash({ title, code, favicon: faviconDataUrl })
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
  const canExportBookmarks = Boolean(bookmarksHtml) && !isEmpty && !result.error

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
        drawerOpen={activeModal === 'examples'}
        shareStatus={shareStatus}
        canShare={!isEmpty}
        onToggleDrawer={() => toggleModal('examples', 'btn-examples-drawer')}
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
            onFormat={() => beautifyCode(false)}
            onRunCode={handleRunCode}
            onClear={handleClear}
            onReverseDecode={() => beautifyCode(true)}
            onDismissReverse={() => setDismissedReverseFor(code)}
            onDismissRunFeedback={() => setRunFeedback(null)}
          />
        </div>

        <div className="flex min-h-0 min-w-0 flex-col overflow-hidden">
          <BookmarkletBar
            title={title}
            bookmarkletUrl={result.bookmarkletUrl}
            favicon={favicon}
            faviconPickerOpen={activeModal === 'favicon'}
            isEmpty={isEmpty}
            hasError={Boolean(result.error)}
            copied={copiedTarget === 'bar'}
            t={t}
            onTitleChange={setTitle}
            onToggleFaviconPicker={() => toggleModal('favicon', 'btn-favicon-picker')}
            onCopyUrl={() => handleCopy('bar', result.bookmarkletUrl)}
            onDownloadBookmarksHtml={handleDownloadBookmarksHtml}
          />

          <CompressionMeter
            metrics={result.metrics}
            isCompiling={isCompiling}
            hasError={Boolean(result.error)}
            isEmpty={isEmpty}
            isPaste={lastTriggerIsPaste}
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
            copiedTab={copiedTarget === 'bar' ? null : copiedTarget}
            t={t}
            onTabChange={setActiveTab}
            onCopy={handleCopy}
            onDownloadMinJs={handleDownloadMinJs}
            onDownloadBookmarksHtml={handleDownloadBookmarksHtml}
            onLoadStarter={() => handleLoadExample(EXAMPLES[0])}
          />
        </div>
      </main>

      <ExamplesDrawer
        open={activeModal === 'examples'}
        lang={lang}
        t={t}
        onClose={() => closeModal('btn-examples-drawer')}
        onLoadExample={handleLoadExample}
      />

      <FaviconPicker
        open={activeModal === 'favicon'}
        title={title}
        favicon={favicon}
        lang={lang}
        t={t}
        canExport={canExportBookmarks}
        onChange={setFavicon}
        onDownloadBookmarksHtml={handleDownloadBookmarksHtml}
        onClose={() => closeModal('btn-favicon-picker')}
      />
    </div>
  )
}
