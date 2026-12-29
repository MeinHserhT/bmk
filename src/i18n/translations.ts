import type { Language } from '../core/types'

export interface Translations {
  skipToMain: string
  brandTagline: string
  examplesBtn: string
  shareBtn: string
  shareCopied: string
  shareTooLong: string
  shareLoadedBanner: string
  dismiss: string
  themeToDark: string
  themeToLight: string
  langSwitchLabel: string
  githubLabel: string

  sourcePaneTitle: string
  editorLabel: string
  editorPlaceholder: string
  pasteBtn: string
  pasteFailed: string
  formatBtn: string
  runBtn: string
  clearBtn: string
  runSuccess: string
  runErrorPrefix: string

  reverseBannerText: string
  reverseDecodeBtn: string
  reverseIgnoreBtn: string

  titleLabel: string
  titlePlaceholder: string
  dragTitleHint: string
  copyUrlBtn: string
  copiedBtn: string

  stampReady: string
  stampAutoPaste: string
  stampMinifying: string
  stampError: string
  stampAsync: string
  stampSafe: string
  stampCaution: string
  stampDanger: string
  urlSizePrefix: string

  tabBookmarklet: string
  tabMinified: string
  tabHtml: string
  copyBtn: string
  downloadMinJsBtn: string

  emptyTitle: string
  emptyBody: string
  emptyAction: string
  loadingBody: string
  errorTitle: string
  lineColLabel: (line?: number, col?: number) => string

  drawerTitle: string
  drawerClose: string
  catAll: string
  catPage: string
  catNavigation: string
  catDevtools: string
  loadBtn: string
  dragExampleHint: string
}

export const TRANSLATIONS: Record<Language, Translations> = {
  vi: {
    skipToMain: 'Chuyển tới nội dung chính',
    brandTagline: 'Bookmarklet & JS Minifier',
    examplesBtn: 'Ví dụ',
    shareBtn: 'Chia sẻ',
    shareCopied: 'Đã chép link',
    shareTooLong: 'Mã quá dài cho URL chia sẻ. Hãy sao chép kết quả trực tiếp.',
    shareLoadedBanner: 'Đã nạp mã từ liên kết chia sẻ. Kiểm tra kỹ trước khi chạy.',
    dismiss: 'Đóng',
    themeToDark: 'Chuyển giao diện tối',
    themeToLight: 'Chuyển giao diện sáng',
    langSwitchLabel: 'Chuyển ngôn ngữ sang tiếng Anh',
    githubLabel: 'GitHub',

    sourcePaneTitle: 'Nguồn JS',
    editorLabel: 'Trình soạn thảo JavaScript, tự động nén khi dán',
    editorPlaceholder: '// Dán mã JavaScript để tự nén ngay...',
    pasteBtn: 'Dán',
    pasteFailed: 'Clipboard bị chặn. Nhấn Ctrl+V hoặc Cmd+V trực tiếp vào khung mã.',
    formatBtn: 'Format',
    runBtn: 'Chạy',
    clearBtn: 'Xóa',
    runSuccess: 'Đã thực thi mã trên trang này.',
    runErrorPrefix: 'Lỗi chạy mã:',

    reverseBannerText: 'Phát hiện URL javascript:. Giải mã về JS?',
    reverseDecodeBtn: 'Giải mã',
    reverseIgnoreBtn: 'Bỏ qua',

    titleLabel: 'Tên bookmarklet',
    titlePlaceholder: 'Tên bookmarklet',
    dragTitleHint: 'Kéo lên thanh dấu trang hoặc bấm thử',
    copyUrlBtn: 'Chép URL',
    copiedBtn: 'Đã chép',

    stampReady: 'READY',
    stampAutoPaste: 'PASTE',
    stampMinifying: 'MINIFYING',
    stampError: 'INVALID',
    stampAsync: 'ASYNC',
    stampSafe: '< 2 KB',
    stampCaution: '> 2 KB',
    stampDanger: '>= 64 KB',
    urlSizePrefix: 'URL',

    tabBookmarklet: 'javascript: URL',
    tabMinified: 'Minified JS',
    tabHtml: 'HTML <a>',
    copyBtn: 'Sao chép',
    downloadMinJsBtn: 'Tải .min.js',

    emptyTitle: 'Chưa có mã nguồn',
    emptyBody: 'Dán JavaScript ở khung trái hoặc nạp ví dụ mẫu.',
    emptyAction: 'Nạp ví dụ mẫu',
    loadingBody: 'Đang nén bằng Terser...',
    errorTitle: 'Lỗi cú pháp JavaScript',
    lineColLabel: (line, col) =>
      line !== undefined
        ? col !== undefined
          ? `Dòng ${line}, cột ${col}`
          : `Dòng ${line}`
        : 'Lỗi cú pháp',

    drawerTitle: 'Ví dụ mẫu',
    drawerClose: 'Đóng danh sách ví dụ',
    catAll: 'Tất cả',
    catPage: 'Trang',
    catNavigation: 'URL',
    catDevtools: 'DevTools',
    loadBtn: 'Nạp',
    dragExampleHint: 'Kéo lên thanh dấu trang hoặc bấm thử',
  },
  en: {
    skipToMain: 'Skip to main content',
    brandTagline: 'Bookmarklet & JS Minifier',
    examplesBtn: 'Examples',
    shareBtn: 'Share',
    shareCopied: 'Link copied',
    shareTooLong: 'Code exceeds URL limit. Copy the output directly instead.',
    shareLoadedBanner: 'Loaded from shared link. Review the code before running.',
    dismiss: 'Dismiss',
    themeToDark: 'Switch to dark theme',
    themeToLight: 'Switch to light theme',
    langSwitchLabel: 'Switch language to Vietnamese',
    githubLabel: 'GitHub',

    sourcePaneTitle: 'JS Source',
    editorLabel: 'JavaScript editor, auto-minifies on paste',
    editorPlaceholder: '// Paste JavaScript to auto-minify...',
    pasteBtn: 'Paste',
    pasteFailed: 'Clipboard blocked. Press Ctrl+V or Cmd+V directly in the editor.',
    formatBtn: 'Format',
    runBtn: 'Run',
    clearBtn: 'Clear',
    runSuccess: 'Executed snippet on this page.',
    runErrorPrefix: 'Runtime error:',

    reverseBannerText: 'Detected javascript: URL. Decode to JS?',
    reverseDecodeBtn: 'Decode',
    reverseIgnoreBtn: 'Ignore',

    titleLabel: 'Bookmarklet title',
    titlePlaceholder: 'Bookmarklet title',
    dragTitleHint: 'Drag to bookmarks bar or click to test',
    copyUrlBtn: 'Copy URL',
    copiedBtn: 'Copied',

    stampReady: 'READY',
    stampAutoPaste: 'PASTE',
    stampMinifying: 'MINIFYING',
    stampError: 'INVALID',
    stampAsync: 'ASYNC',
    stampSafe: '< 2 KB',
    stampCaution: '> 2 KB',
    stampDanger: '>= 64 KB',
    urlSizePrefix: 'URL',

    tabBookmarklet: 'javascript: URL',
    tabMinified: 'Minified JS',
    tabHtml: 'HTML <a>',
    copyBtn: 'Copy',
    downloadMinJsBtn: 'Download .min.js',

    emptyTitle: 'No source code',
    emptyBody: 'Paste JavaScript on the left or load an example.',
    emptyAction: 'Load starter example',
    loadingBody: 'Minifying with Terser...',
    errorTitle: 'JavaScript syntax error',
    lineColLabel: (line, col) =>
      line !== undefined
        ? col !== undefined
          ? `Line ${line}, col ${col}`
          : `Line ${line}`
        : 'Syntax error',

    drawerTitle: 'Examples',
    drawerClose: 'Close examples',
    catAll: 'All',
    catPage: 'Page',
    catNavigation: 'URL',
    catDevtools: 'DevTools',
    loadBtn: 'Load',
    dragExampleHint: 'Drag to bookmarks bar or click to test',
  },
}
