# bmk

Bookmarklet Maker & Automatic Client-Side JavaScript Minifier powered by [Terser](https://terser.org/).

Live app: **https://meinhserht.github.io/bmk/**

## Features

- **Instant Auto-Minification on Paste**: Paste JavaScript into the editor to immediately minify with **Terser 5** inside a Web Worker (0ms debounce on paste, live debounced updates while typing), while keeping your original readable source intact.
- **100% Client-Side & Private**: Replaces third-party remote minifier APIs (no CORS issues, no rate limits, works offline, your code never leaves the browser).
- **Safe Bookmarklet Packaging**:
  - Automatic IIFE wrapping (`void (()=>{...})()`) to avoid leaking globals or overwriting the page DOM with a return value.
  - Automatic top-level `await` detection (`void (async()=>{...})()`).
  - Compact (`encodeURI` + `#` escape), full (`encodeURIComponent`), and minimal URL encoding modes.
  - Full Terser controls: compress, mangle variable names, strip comments, drop `console.*`, and ES target (`ES2022` / `ES2020` / `ES5`).
- **Custom Bookmarklet Favicons**: Upload or drag-drop an image (`PNG`, `SVG`, `JPG`, `ICO`, `WebP`), paste from clipboard, or build a 32×32 PNG monogram badge with automatic WCAG contrast, preview it at 16×16 bookmarks-bar size, and export a Netscape `Bookmarks .html` file (`ICON="data:image/png;base64,..."`) ready to import into Chrome, Edge, Brave, or Firefox.
- **Multiple Outputs**: Draggable bookmarklet link button, copyable `javascript:` URL, pure Toptal-style **Minified JS** (with `.min.js` download), `HTML <a>` snippet, and `Bookmarks .html` file export.
- **Reverse Decode & Format**: Paste an existing `javascript:...` URL to trigger a 1-click banner that decodes, unwraps, and formats it back into readable JavaScript.
- **Live Telemetry**: Real-time UTF-8 byte counts (source, minified, bookmarklet URL), savings percentage, compile duration, and browser URL length status.
- **Shareable Links**: Compress title, code, options, and optional favicon into a `#bmk=` URL hash (never auto-executes shared scripts).
- **Upgraded Examples Gallery**: Classic recipes inspired by [caiorss/bookmarklet-maker](https://caiorss.github.io/bookmarklet-maker/) plus modern utilities, ready to drag or load into the editor.
- **Bilingual & Theme-Aware**: Vietnamese (default) and English UI, automatic Light/Dark mode following OS preference with persistent toggle.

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
