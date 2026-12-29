import type { Language } from '../core/types'

export interface Translations {
  skipToMain: string
  brandSubtitle: string
  navExamples: string
  navGithub: string
  shareButton: string
  shareCopied: string
  shareTooLong: string
  shareLoadedBanner: string
  dismiss: string
  themeToDark: string
  themeToLight: string
  langSwitchLabel: string

  editorHeading: string
  editorLabel: string
  editorPlaceholder: string
  pasteBtn: string
  pasteFailed: string
  formatBtn: string
  runBtn: string
  clearBtn: string
  runSuccess: string
  runErrorPrefix: string

  reverseBannerTitle: string
  reverseBannerAction: string
  reverseBannerIgnore: string

  titleLabel: string
  titlePlaceholder: string
  dragHint: string
  dragWithIconHint: string
  dragEmptyHint: string
  dragErrorHint: string
  copyBookmarkletBtn: string
  downloadBookmarksHtmlBtn: string
  copiedBtn: string

  faviconLabel: string
  faviconEmptyHint: string
  faviconReadyMeta: (source: 'upload' | 'badge', fileName?: string) => string
  faviconUploadBtn: string
  faviconPasteBtn: string
  faviconBadgeBtn: string
  faviconBadgeCloseBtn: string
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

  metricOriginal: string
  metricMinified: string
  metricBookmarklet: string
  metricSaved: string
  metricSpeed: string
  statusMinifying: string
  statusAutoPaste: string
  statusReady: string
  statusError: string
  lengthSafe: string
  lengthCaution: string
  lengthDanger: string
  autoAsyncDetected: string

  optionsToggle: string
  optionsReset: string
  optWrapper: string
  optWrapperAuto: string
  optWrapperIife: string
  optWrapperAsyncIife: string
  optWrapperClassic: string
  optWrapperNone: string
  optEncoding: string
  optEncodingCompact: string
  optEncodingFull: string
  optEncodingRaw: string
  optEcma: string
  optCompress: string
  optMangle: string
  optStripComments: string
  optDropConsole: string

  tabBookmarklet: string
  tabMinified: string
  tabHtml: string
  tabBookmarksHtml: string
  copyOutputBtn: string
  downloadMinJsBtn: string
  bookmarksImportHelpTitle: string
  bookmarksImportChrome: string
  bookmarksImportFirefox: string
  bookmarksImportCaveat: string

  emptyOutputTitle: string
  emptyOutputBody: string
  emptyOutputAction: string
  loadingOutputBody: string
  syntaxErrorTitle: string
  syntaxErrorHint: string
  lineColLabel: (line?: number, col?: number) => string

  examplesHeading: string
  examplesSubtitle: string
  catAll: string
  catPage: string
  catNavigation: string
  catDevtools: string
  loadIntoEditor: string
  dragBookmarkletTitle: string

  footerNote: string
  footerInspiredBy: string
  footerPoweredBy: string
}

export const TRANSLATIONS: Record<Language, Translations> = {
  vi: {
    skipToMain: 'Chuyển thẳng tới nội dung chính',
    brandSubtitle: 'Tạo Bookmarklet & Tự động nén JS bằng Terser',
    navExamples: 'Ví dụ mẫu',
    navGithub: 'GitHub',
    shareButton: 'Chia sẻ',
    shareCopied: 'Đã sao chép link',
    shareTooLong: 'Mã quá dài cho URL, hãy dùng nút sao chép kết quả',
    shareLoadedBanner: 'Đã nạp mã từ liên kết chia sẻ. Kiểm tra kỹ mã trước khi bấm Chạy thử.',
    dismiss: 'Đóng',
    themeToDark: 'Chuyển sang giao diện tối',
    themeToLight: 'Chuyển sang giao diện sáng',
    langSwitchLabel: 'Chuyển ngôn ngữ giao diện sang tiếng Anh',

    editorHeading: 'Mã nguồn JavaScript',
    editorLabel: 'Khung nhập mã nguồn JavaScript (tự động nén ngay khi dán)',
    editorPlaceholder: '// Dán mã JavaScript vào đây để tự động nén thành bookmarklet...',
    pasteBtn: 'Dán mã',
    pasteFailed: 'Trình duyệt chặn đọc clipboard. Hãy nhấn Ctrl+V (hoặc Cmd+V) trực tiếp vào khung mã.',
    formatBtn: 'Format',
    runBtn: 'Chạy thử',
    clearBtn: 'Xóa',
    runSuccess: 'Đã thực thi đoạn mã trên trang hiện tại.',
    runErrorPrefix: 'Lỗi khi chạy mã:',

    reverseBannerTitle: 'Phát hiện URL javascript: có sẵn. Bạn muốn giải mã và format lại thành JS dễ đọc?',
    reverseBannerAction: 'Giải mã & Format thành JS',
    reverseBannerIgnore: 'Bỏ qua',

    titleLabel: 'Tên bookmarklet',
    titlePlaceholder: 'Nhập tên hiển thị trên thanh dấu trang',
    dragHint: 'Kéo thả nút này lên thanh dấu trang, hoặc bấm để chạy thử trực tiếp.',
    dragWithIconHint:
      'Trình duyệt không lưu favicon khi kéo-thả trực tiếp. Hãy tải file Bookmarks .html rồi Import (Ctrl+Shift+O) để giữ icon trên thanh dấu trang.',
    dragEmptyHint: 'Nhập hoặc dán mã JavaScript để tạo nút bookmarklet kéo-thả.',
    dragErrorHint: 'Sửa lỗi cú pháp ở khung mã để tạo lại nút bookmarklet hợp lệ.',
    copyBookmarkletBtn: 'Sao chép URL',
    downloadBookmarksHtmlBtn: 'Tải Bookmarks .html',
    copiedBtn: 'Đã sao chép',

    faviconLabel: 'Favicon bookmarklet',
    faviconEmptyHint:
      'Tải ảnh (PNG, SVG, JPG, ICO, WebP), dán ảnh (Ctrl+V) hoặc tạo icon chữ 32×32 PNG.',
    faviconReadyMeta: (source, fileName) =>
      source === 'upload'
        ? fileName
          ? `32×32 PNG từ ${fileName}`
          : '32×32 PNG từ ảnh đã dán'
        : '32×32 PNG từ bộ tạo icon chữ',
    faviconUploadBtn: 'Tải ảnh',
    faviconPasteBtn: 'Dán ảnh',
    faviconBadgeBtn: 'Tạo icon chữ',
    faviconBadgeCloseBtn: 'Đóng bộ tạo',
    faviconRemoveBtn: 'Xóa icon',
    faviconProcessing: 'Đang thu gọn ảnh về 32×32 PNG...',
    faviconDropHint: 'Thả ảnh vào đây để dùng làm favicon',
    faviconErrInvalidType:
      'Tệp này không phải định dạng ảnh hỗ trợ. Hãy chọn PNG, SVG, JPG, ICO hoặc WebP.',
    faviconErrTooLarge: 'Ảnh vượt quá 5 MB. Hãy chọn ảnh nhẹ hơn rồi thử lại.',
    faviconErrDecode:
      'Không đọc được tệp ảnh này. Hãy thử lưu lại dạng PNG hoặc chọn tệp khác.',
    faviconErrPasteUnavailable:
      'Trình duyệt chặn đọc ảnh từ clipboard. Hãy bấm vào khung favicon rồi nhấn Ctrl+V (hoặc Cmd+V), hoặc dùng nút Tải ảnh.',
    faviconErrPasteEmpty: 'Clipboard hiện không chứa hình ảnh. Hãy sao chép một ảnh rồi thử lại.',
    faviconBadgeTextLabel: 'Ký tự (tối đa 2)',
    faviconBadgeTextPlaceholder: 'VD: BM',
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
    faviconImgAlt: 'Favicon của bookmarklet',

    metricOriginal: 'Mã gốc',
    metricMinified: 'Minified JS',
    metricBookmarklet: 'URL bookmarklet',
    metricSaved: 'Giảm',
    metricSpeed: 'Thời gian',
    statusMinifying: 'Đang nén bằng Terser...',
    statusAutoPaste: 'Tự động nén khi dán',
    statusReady: 'Sẵn sàng',
    statusError: 'Lỗi cú pháp',
    lengthSafe: 'Độ dài an toàn (< 2 KB)',
    lengthCaution: 'Lưu ý: > 2 KB (tương thích tốt trên trình duyệt mới)',
    lengthDanger: 'Cảnh báo: >= 64 KB (có thể vượt giới hạn đồng bộ dấu trang)',
    autoAsyncDetected: 'Tự động bọc async IIFE',

    optionsToggle: 'Tùy chỉnh Terser & Đóng gói',
    optionsReset: 'Khôi phục mặc định',
    optWrapper: 'Kiểu bọc (IIFE)',
    optWrapperAuto: 'Tự động (IIFE + nhận diện async)',
    optWrapperIife: 'Arrow IIFE: void (()=>{...})()',
    optWrapperAsyncIife: 'Async IIFE: void (async()=>{...})()',
    optWrapperClassic: 'Classic ES5: void (function(){...})()',
    optWrapperNone: 'Không bọc (giữ nguyên mã)',
    optEncoding: 'Mã hóa URL',
    optEncodingCompact: 'Tối ưu độ dài (encodeURI + #)',
    optEncodingFull: 'Đầy đủ (encodeURIComponent)',
    optEncodingRaw: 'Tối giản (chỉ mã hóa % và #)',
    optEcma: 'Chuẩn ECMAScript',
    optCompress: 'Nén & xóa mã thừa (Compress)',
    optMangle: 'Rút gọn tên biến (Mangle)',
    optStripComments: 'Xóa toàn bộ comment',
    optDropConsole: 'Xóa lệnh console.*',

    tabBookmarklet: 'javascript: URL',
    tabMinified: 'Minified JS',
    tabHtml: 'HTML <a>',
    tabBookmarksHtml: 'Bookmarks .html',
    copyOutputBtn: 'Sao chép',
    downloadMinJsBtn: 'Tải .min.js',
    bookmarksImportHelpTitle: 'Cách nhập vào trình duyệt để hiển thị favicon:',
    bookmarksImportChrome:
      'Chrome / Edge / Brave: Nhấn Ctrl+Shift+O (macOS: Cmd+Option+B), mở menu ⋮ rồi chọn Import bookmarks, sau đó kéo bookmarklet từ thư mục Imported lên thanh dấu trang.',
    bookmarksImportFirefox:
      'Firefox: Nhấn Ctrl+Shift+O (macOS: Cmd+Shift+O), chọn Import and Backup -> Import Bookmarks from HTML.',
    bookmarksImportCaveat:
      'Lưu ý: Đổi tên hoặc di chuyển thư mục vẫn giữ favicon, nhưng sửa nội dung URL javascript: sau khi nhập sẽ xóa icon.',

    emptyOutputTitle: 'Chưa có mã nguồn',
    emptyOutputBody: 'Dán một đoạn mã JavaScript vào khung bên trái, hoặc nạp nhanh một ví dụ mẫu ở phía dưới.',
    emptyOutputAction: 'Nạp ví dụ đầu tiên',
    loadingOutputBody: 'Đang nén mã JavaScript trong Web Worker...',
    syntaxErrorTitle: 'Không thể nén do lỗi cú pháp JavaScript',
    syntaxErrorHint: 'Kiểm tra dòng được đánh dấu đỏ trong khung nhập mã và sửa lại cú pháp.',
    lineColLabel: (line, col) =>
      line !== undefined
        ? col !== undefined
          ? `Dòng ${line}, cột ${col}`
          : `Dòng ${line}`
        : 'Lỗi cú pháp',

    examplesHeading: 'Thư viện ví dụ mẫu',
    examplesSubtitle:
      'Kế thừa từ caiorss/bookmarklet-maker và bổ sung các tiện ích hiện đại. Bấm nạp vào editor để chỉnh sửa hoặc kéo trực tiếp lên thanh dấu trang.',
    catAll: 'Tất cả',
    catPage: 'Tiện ích trang',
    catNavigation: 'Điều hướng & URL',
    catDevtools: 'DevTools',
    loadIntoEditor: 'Nạp vào Editor',
    dragBookmarkletTitle: 'Kéo lên thanh dấu trang hoặc bấm để thử',

    footerNote: 'Chạy 100% trên trình duyệt, mã của bạn không bao giờ được gửi ra máy chủ bên ngoài.',
    footerInspiredBy: 'Lấy cảm hứng từ caiorss/bookmarklet-maker',
    footerPoweredBy: 'Bộ nén cục bộ: Terser',
  },
  en: {
    skipToMain: 'Skip to main content',
    brandSubtitle: 'Bookmarklet Maker & Automatic Terser JS Minifier',
    navExamples: 'Examples',
    navGithub: 'GitHub',
    shareButton: 'Share',
    shareCopied: 'Link copied',
    shareTooLong: 'Code is too long for a shareable URL; copy the output directly instead',
    shareLoadedBanner: 'Loaded script from shared link. Review the code before clicking Run Code.',
    dismiss: 'Dismiss',
    themeToDark: 'Switch to dark theme',
    themeToLight: 'Switch to light theme',
    langSwitchLabel: 'Switch interface language to Vietnamese',

    editorHeading: 'JavaScript Source',
    editorLabel: 'JavaScript source code editor (auto-minifies on paste)',
    editorPlaceholder: '// Paste JavaScript code here to auto-minify into a bookmarklet...',
    pasteBtn: 'Paste',
    pasteFailed: 'Browser blocked clipboard read. Press Ctrl+V (or Cmd+V) directly in the editor.',
    formatBtn: 'Format',
    runBtn: 'Run Code',
    clearBtn: 'Clear',
    runSuccess: 'Executed snippet on the current page.',
    runErrorPrefix: 'Runtime error:',

    reverseBannerTitle: 'Detected an existing javascript: URL. Decode and format it back into readable JS?',
    reverseBannerAction: 'Decode & Format JS',
    reverseBannerIgnore: 'Ignore',

    titleLabel: 'Bookmarklet title',
    titlePlaceholder: 'Name shown on your bookmarks bar',
    dragHint: 'Drag this button to your bookmarks bar, or click it to test right here.',
    dragWithIconHint:
      'Browsers ignore custom favicons on drag-and-drop. Download Bookmarks .html and import it (Ctrl+Shift+O) to keep the icon on your bookmarks bar.',
    dragEmptyHint: 'Paste or type JavaScript to generate a draggable bookmarklet.',
    dragErrorHint: 'Fix the syntax error in the source editor to generate a valid bookmarklet.',
    copyBookmarkletBtn: 'Copy URL',
    downloadBookmarksHtmlBtn: 'Download Bookmarks .html',
    copiedBtn: 'Copied',

    faviconLabel: 'Bookmarklet favicon',
    faviconEmptyHint:
      'Upload an image (PNG, SVG, JPG, ICO, WebP), paste (Ctrl+V), or build a 32×32 PNG letter icon.',
    faviconReadyMeta: (source, fileName) =>
      source === 'upload'
        ? fileName
          ? `32×32 PNG from ${fileName}`
          : '32×32 PNG from pasted image'
        : '32×32 PNG letter badge',
    faviconUploadBtn: 'Upload image',
    faviconPasteBtn: 'Paste image',
    faviconBadgeBtn: 'Letter icon',
    faviconBadgeCloseBtn: 'Close builder',
    faviconRemoveBtn: 'Remove',
    faviconProcessing: 'Resizing image to 32×32 PNG...',
    faviconDropHint: 'Drop image here to set as favicon',
    faviconErrInvalidType:
      'Unsupported file type. Choose a PNG, SVG, JPG, ICO, or WebP image.',
    faviconErrTooLarge: 'Image exceeds 5 MB. Pick a smaller file and try again.',
    faviconErrDecode: 'Could not decode this image. Try saving it as PNG or choosing another file.',
    faviconErrPasteUnavailable:
      'Browser blocked clipboard image read. Click the favicon box and press Ctrl+V (or Cmd+V), or use Upload image.',
    faviconErrPasteEmpty: 'No image found in clipboard. Copy an image first and try again.',
    faviconBadgeTextLabel: 'Characters (max 2)',
    faviconBadgeTextPlaceholder: 'e.g. BM',
    faviconBadgeShapeLabel: 'Shape',
    faviconShapeRounded: 'Rounded',
    faviconShapeCircle: 'Circle',
    faviconShapeSquare: 'Square',
    faviconBadgeColorLabel: 'Background',
    faviconBadgeCustomColor: 'Pick custom background color',
    faviconBadgeFgLabel: 'Text color',
    faviconFgAuto: 'Auto',
    faviconFgLight: 'White',
    faviconFgDark: 'Dark',
    faviconPreviewLabel: 'Bookmarks bar preview',
    faviconPreviewIconOnly: 'Icon only',
    faviconImgAlt: 'Bookmarklet favicon',

    metricOriginal: 'Source',
    metricMinified: 'Minified JS',
    metricBookmarklet: 'Bookmarklet URL',
    metricSaved: 'Saved',
    metricSpeed: 'Time',
    statusMinifying: 'Minifying with Terser...',
    statusAutoPaste: 'Auto-minified on paste',
    statusReady: 'Ready',
    statusError: 'Syntax error',
    lengthSafe: 'Safe length (< 2 KB)',
    lengthCaution: 'Notice: > 2 KB (works well on modern browsers)',
    lengthDanger: 'Warning: >= 64 KB (may exceed browser bookmark sync limits)',
    autoAsyncDetected: 'Auto async IIFE',

    optionsToggle: 'Terser & Packaging Options',
    optionsReset: 'Reset defaults',
    optWrapper: 'Wrapper (IIFE)',
    optWrapperAuto: 'Auto (IIFE + async detection)',
    optWrapperIife: 'Arrow IIFE: void (()=>{...})()',
    optWrapperAsyncIife: 'Async IIFE: void (async()=>{...})()',
    optWrapperClassic: 'Classic ES5: void (function(){...})()',
    optWrapperNone: 'None (raw minified code)',
    optEncoding: 'URL Encoding',
    optEncodingCompact: 'Compact (encodeURI + #)',
    optEncodingFull: 'Full (encodeURIComponent)',
    optEncodingRaw: 'Minimal (escape % and # only)',
    optEcma: 'ECMAScript Target',
    optCompress: 'Compress & dead-code elimination',
    optMangle: 'Mangle variable names',
    optStripComments: 'Strip all comments',
    optDropConsole: 'Drop console.* calls',

    tabBookmarklet: 'javascript: URL',
    tabMinified: 'Minified JS',
    tabHtml: 'HTML <a>',
    tabBookmarksHtml: 'Bookmarks .html',
    copyOutputBtn: 'Copy',
    downloadMinJsBtn: 'Download .min.js',
    bookmarksImportHelpTitle: 'How to import and keep the favicon:',
    bookmarksImportChrome:
      'Chrome / Edge / Brave: Press Ctrl+Shift+O (macOS: Cmd+Option+B), open the ⋮ menu, choose Import bookmarks, then drag the bookmarklet from the Imported folder to your bookmarks bar.',
    bookmarksImportFirefox:
      'Firefox: Press Ctrl+Shift+O (macOS: Cmd+Shift+O), then choose Import and Backup -> Import Bookmarks from HTML.',
    bookmarksImportCaveat:
      'Note: Renaming or moving folders preserves the favicon, but editing the javascript: URL after import clears the icon.',

    emptyOutputTitle: 'No source code yet',
    emptyOutputBody: 'Paste a JavaScript snippet into the editor on the left, or load one of the examples below.',
    emptyOutputAction: 'Load starter example',
    loadingOutputBody: 'Minifying JavaScript inside a Web Worker...',
    syntaxErrorTitle: 'Cannot minify due to a JavaScript syntax error',
    syntaxErrorHint: 'Inspect the highlighted line in the editor and fix the syntax.',
    lineColLabel: (line, col) =>
      line !== undefined
        ? col !== undefined
          ? `Line ${line}, col ${col}`
          : `Line ${line}`
        : 'Syntax error',

    examplesHeading: 'Examples Gallery',
    examplesSubtitle:
      'Upgraded recipes from caiorss/bookmarklet-maker plus practical modern utilities. Load any example into the editor or drag it straight to your bookmarks bar.',
    catAll: 'All',
    catPage: 'Page Utilities',
    catNavigation: 'Navigation & URL',
    catDevtools: 'DevTools',
    loadIntoEditor: 'Load in Editor',
    dragBookmarkletTitle: 'Drag to bookmarks bar or click to test',

    footerNote: 'Runs 100% locally in your browser. Your code never leaves this page.',
    footerInspiredBy: 'Inspired by caiorss/bookmarklet-maker',
    footerPoweredBy: 'Local minifier: Terser',
  },
}
