# bmk

Full-viewport bookmarklet maker and automatic client-side JavaScript minifier powered by [Terser](https://terser.org/).

Live app: **https://meinhserht.github.io/bmk/**

## Features

- **Full-Viewport Split Workbench**: Zero-chrome `100dvh` desktop split layout pairing a CodeMirror 6 JavaScript editor on the left with the live bookmarklet bar, Compression Proportion Meter, and compiled output tabs on the right.
- **Instant Auto-Minification on Paste**: Paste JavaScript to minify immediately with **Terser 5** inside a Web Worker (0ms debounce on paste, 220ms live debounce while typing), while keeping your readable source intact.
- **Automatic Optimal Packaging**: Zero options clutter. Automatically wraps scripts in a safe `void (()=>{...})()` IIFE (or `void (async()=>{...})()` when top-level `await` is detected), runs Terser compress/mangle/comment-stripping, and applies compact `encodeURI` + `#` URL encoding.
- **Custom Bookmarklet Favicons & Netscape Export**: Open the Favicon Picker from the bookmarklet bar to upload or drag-drop an image (`PNG`, `SVG`, `JPG`, `ICO`, `WebP`), paste from clipboard, or build a 32×32 PNG monogram badge with automatic WCAG contrast, preview at 16×16 bookmarks-bar size, and export a browser-importable `Bookmarks .html` file (`ICON="data:image/png;base64,..."`) for Chrome, Edge, Brave, or Firefox.
- **100% Client-Side & Private**: Runs completely in the browser with no external minifier APIs, no CORS failures, no rate limits, and offline support.
- **Bookmarklet Bar & 4 Output Formats**: Inline favicon trigger, bookmarklet title input, draggable bookmarklet tag, one-click Copy URL and `.html` export, plus tabbed `javascript:` URL, pure `Minified JS` (with `.min.js` download), `HTML <a>` snippet, and `Bookmarks .html` outputs.
- **Compression Proportion Meter**: Live UTF-8 savings percentage, raw-to-minified-to-URL byte bar, compile duration, and stamped browser length status (`< 2 KB`, `> 2 KB`, `>= 64 KB`).
- **Reverse Decode, Format & Run**: Paste an existing `javascript:...` URL to trigger a 1-click decode and format banner, beautify JS in place, or run the compiled snippet directly on the current page.
- **Slide-Over Examples Drawer**: Lightweight category-filtered drawer with 10 curated recipes inspired by [caiorss/bookmarklet-maker](https://caiorss.github.io/bookmarklet-maker/) plus modern DevTools helpers, ready to drag or load straight into the editor.
- **Shareable Links**: Compresses title, code, options, and optional favicon into a `#bmk=` URL hash (never auto-executes shared scripts).
- **Bilingual & Theme-Aware**: Vietnamese (default) and English UI with OS-aware Light and Dark themes.

## Development

```bash
npm install
npm run dev
```

## Testing & Build

```bash
npm run typecheck
npm run test:run
npm run build
```

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`, which runs typecheck, unit tests, builds with `VITE_BASE_PATH=/bmk/`, and publishes to GitHub Pages.
