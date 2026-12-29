export type WrapperMode = 'auto' | 'iife' | 'async-iife' | 'classic-iife' | 'none'

export type EncodingMode = 'compact' | 'full' | 'raw'

export type OutputTab = 'bookmarklet' | 'minified' | 'html' | 'bookmarks'

export type ThemeMode = 'light' | 'dark'

export type Language = 'vi' | 'en'

export type CompileTrigger = 'initial' | 'paste' | 'edit' | 'options' | 'example' | 'share'

export type FaviconShape = 'rounded' | 'circle' | 'square'

export type FaviconFgMode = 'auto' | 'light' | 'dark'

export interface FaviconBadgeConfig {
  text: string
  bgColor: string
  fgMode: FaviconFgMode
  shape: FaviconShape
}

export interface BookmarkletFavicon {
  dataUrl: string
  source: 'upload' | 'badge'
  fileName?: string
  badge?: FaviconBadgeConfig
}

export interface MinifyOptions {
  wrapper: WrapperMode
  encoding: EncodingMode
  mangle: boolean
  compress: boolean
  dropConsole: boolean
  stripComments: boolean
  ecma: 5 | 2020 | 2022
}

export const DEFAULT_MINIFY_OPTIONS: MinifyOptions = {
  wrapper: 'auto',
  encoding: 'compact',
  mangle: true,
  compress: true,
  dropConsole: false,
  stripComments: true,
  ecma: 2020,
}

export interface CompileError {
  message: string
  line?: number
  col?: number
}

export type LengthStatus = 'safe' | 'caution' | 'danger'

export interface CompileMetrics {
  rawBytes: number
  minifiedBytes: number
  bookmarkletBytes: number
  savedPercent: number
  durationMs: number
  detectedAsync: boolean
  alreadyWrapped: boolean
  lengthStatus: LengthStatus
}

export interface CompileResult {
  ok: boolean
  minifiedJs: string
  bookmarkletBody: string
  bookmarkletUrl: string
  htmlSnippet: string
  metrics: CompileMetrics
  error?: CompileError
}

export interface WorkerCompileRequest {
  type: 'compile'
  requestId: number
  code: string
  title: string
  options: MinifyOptions
}

export interface WorkerBeautifyRequest {
  type: 'beautify'
  requestId: number
  code: string
}

export type WorkerRequest = WorkerCompileRequest | WorkerBeautifyRequest

export interface WorkerCompileResponse {
  type: 'compile-result'
  requestId: number
  result: CompileResult
}

export interface WorkerBeautifyResponse {
  type: 'beautify-result'
  requestId: number
  ok: boolean
  code: string
  error?: string
}

export type WorkerResponse = WorkerCompileResponse | WorkerBeautifyResponse
