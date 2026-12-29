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
  downloadBookmarksHtmlBtn: string
  downloadBookmarksShortBtn: string

  faviconPickerBtn: string
  faviconPickerTitle: string
  faviconCloseBtn: string
  faviconEmptyHint: string
  faviconReadyMeta: (source: 'upload' | 'badge', fileName?: string) => string
  faviconUploadBtn: string
  faviconPasteBtn: string
  faviconBadgeBtn: string
  faviconRemoveBtn: string
  faviconProcessing: string
  faviconDropHint: string
  faviconErrInvalidType: string
  faviconErrTooLarge: string
  faviconErrDecode: string
  faviconErrPasteUnavailable: string
  faviconErrPasteEmpty: string
  faviconBadgeTextLabel: string
  faviconBadgeTextPlaceholder: string
  faviconBadgeShapeLabel: string
  faviconShapeRounded: string
  faviconShapeCircle: string
  faviconShapeSquare: string
  faviconBadgeColorLabel: string
  faviconBadgeCustomColor: string
  faviconBadgeFgLabel: string
  faviconFgAuto: string
  faviconFgLight: string
  faviconFgDark: string
  faviconPreviewLabel: string
  faviconPreviewIconOnly: string
  faviconImgAlt: string
  faviconExportHint: string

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
  tabBookmarksHtml: string
  copyBtn: string
  downloadMinJsBtn: string
  bookmarksImportHelpTitle: string
  bookmarksImportChrome: string
  bookmarksImportFirefox: string
  bookmarksImportCaveat: string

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
    downloadBookmarksHtmlBtn: 'Tải Bookmarks .html',
    downloadBookmarksShortBtn: '.html',

    faviconPickerBtn: 'Chọn hoặc tạo favicon bookmarklet',
    faviconPickerTitle: 'Favicon bookmarklet',
    faviconCloseBtn: 'Đóng khung favicon',
    faviconEmptyHint: 'Tải PNG/SVG/JPG/ICO/WebP, dán ảnh (Ctrl+V) hoặc tạo badge 32×32 PNG.',
    faviconReadyMeta: (source, fileName) =>
      source === 'upload'
        ? fileName
          ? `32×32 PNG · ${fileName}`
          : '32×32 PNG · Ảnh đã dán'
        : '32×32 PNG · Icon chữ',
    faviconUploadBtn: 'Tải ảnh',
    faviconPasteBtn: 'Dán ảnh',
    faviconBadgeBtn: 'Icon chữ',
    faviconRemoveBtn: 'Xóa icon',
    faviconProcessing: 'Đang thu gọn về 32×32 PNG...',
    faviconDropHint: 'Thả ảnh vào đây làm favicon',
    faviconErrInvalidType: 'Không hỗ trợ định dạng này. Chọn PNG, SVG, JPG, ICO hoặc WebP.',
    faviconErrTooLarge: 'Ảnh vượt quá 5 MB. Hãy chọn tệp nhẹ hơn.',
    faviconErrDecode: 'Không đọc được ảnh. Thử lưu lại dạng PNG hoặc chọn tệp khác.',
    faviconErrPasteUnavailable:
      'Clipboard ảnh bị chặn. Nhấn Ctrl+V (Cmd+V) trong khung này hoặc dùng Tải ảnh.',
    faviconErrPasteEmpty: 'Clipboard không có ảnh. Sao chép ảnh trước rồi thử lại.',
    faviconBadgeTextLabel: 'Ký tự (tối đa 2)',
    faviconBadgeTextPlaceholder: 'BM',
    faviconBadgeShapeLabel: 'Hình dạng',
    faviconShapeRounded: 'Bo góc',
    faviconShapeCircle: 'Tròn',
    faviconShapeSquare: 'Vuông',
    faviconBadgeColorLabel: 'Màu nền',
    faviconBadgeCustomColor: 'Chọn màu nền tùy chỉnh',
    faviconBadgeFgLabel: 'Màu chữ',
    faviconFgAuto: 'Tự động',
    faviconFgLight: 'Trắng',
    faviconFgDark: 'Đen',
    faviconPreviewLabel: 'Xem trước thanh dấu trang',
    faviconPreviewIconOnly: 'Chỉ icon',
    faviconImgAlt: 'Favicon bookmarklet',
    faviconExportHint:
      'Kéo-thả bỏ qua icon. Tải Bookmarks .html rồi Import (Ctrl+Shift+O) để giữ favicon.',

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
    tabBookmarksHtml: 'Bookmarks .html',
    copyBtn: 'Sao chép',
    downloadMinJsBtn: 'Tải .min.js',
    bookmarksImportHelpTitle: 'Nhập vào trình duyệt để giữ favicon:',
    bookmarksImportChrome:
      'Chrome / Edge / Brave: Ctrl+Shift+O (macOS: Cmd+Option+B), chọn Import bookmarks rồi kéo ra thanh dấu trang.',
    bookmarksImportFirefox:
      'Firefox: Ctrl+Shift+O (macOS: Cmd+Shift+O), chọn Import and Backup -> Import Bookmarks from HTML.',
    bookmarksImportCaveat:
      'Đổi tên hoặc di chuyển thư mục vẫn giữ icon; sửa URL javascript: sau khi nhập sẽ xóa icon.',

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
    downloadBookmarksHtmlBtn: 'Download Bookmarks .html',
    downloadBookmarksShortBtn: '.html',

    faviconPickerBtn: 'Set or build bookmarklet favicon',
    faviconPickerTitle: 'Bookmarklet favicon',
    faviconCloseBtn: 'Close favicon picker',
    faviconEmptyHint: 'Upload PNG/SVG/JPG/ICO/WebP, paste (Ctrl+V), or build a 32×32 PNG badge.',
    faviconReadyMeta: (source, fileName) =>
      source === 'upload'
        ? fileName
          ? `32×32 PNG · ${fileName}`
          : '32×32 PNG · Pasted image'
        : '32×32 PNG · Letter badge',
    faviconUploadBtn: 'Upload',
    faviconPasteBtn: 'Paste',
    faviconBadgeBtn: 'Letter badge',
    faviconRemoveBtn: 'Remove',
    faviconProcessing: 'Resizing to 32×32 PNG...',
    faviconDropHint: 'Drop image here to set favicon',
    faviconErrInvalidType: 'Unsupported image type. Choose PNG, SVG, JPG, ICO, or WebP.',
    faviconErrTooLarge: 'Image exceeds 5 MB. Pick a smaller file.',
    faviconErrDecode: 'Could not decode image. Save as PNG or pick another file.',
    faviconErrPasteUnavailable:
      'Clipboard image blocked. Press Ctrl+V (Cmd+V) in this dialog or use Upload.',
    faviconErrPasteEmpty: 'No image in clipboard. Copy an image first and retry.',
    faviconBadgeTextLabel: 'Text (max 2)',
    faviconBadgeTextPlaceholder: 'BM',
    faviconBadgeShapeLabel: 'Shape',
    faviconShapeRounded: 'Rounded',
    faviconShapeCircle: 'Circle',
    faviconShapeSquare: 'Square',
    faviconBadgeColorLabel: 'Background',
    faviconBadgeCustomColor: 'Pick custom background color',
    faviconBadgeFgLabel: 'Ink',
    faviconFgAuto: 'Auto',
    faviconFgLight: 'White',
    faviconFgDark: 'Dark',
    faviconPreviewLabel: 'Bookmarks bar preview',
    faviconPreviewIconOnly: 'Icon only',
    faviconImgAlt: 'Bookmarklet favicon',
    faviconExportHint:
      'Drag-and-drop omits custom icons. Download Bookmarks .html and import (Ctrl+Shift+O) to keep it.',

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
    tabBookmarksHtml: 'Bookmarks .html',
    copyBtn: 'Copy',
    downloadMinJsBtn: 'Download .min.js',
    bookmarksImportHelpTitle: 'Import into your browser to keep the favicon:',
    bookmarksImportChrome:
      'Chrome / Edge / Brave: Press Ctrl+Shift+O (macOS: Cmd+Option+B), choose Import bookmarks, then drag to your bookmarks bar.',
    bookmarksImportFirefox:
      'Firefox: Press Ctrl+Shift+O (macOS: Cmd+Shift+O), choose Import and Backup -> Import Bookmarks from HTML.',
    bookmarksImportCaveat:
      'Renaming or moving folders keeps the icon; editing the javascript: URL after import clears it.',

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
