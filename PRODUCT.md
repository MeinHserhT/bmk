# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

JavaScript developers, web power users, and automation tinkers working in desktop and mobile browsers who paste JS snippets, inspect or reverse-engineer existing bookmarklets, and want a ready-to-drag bookmarklet or clean minified script in under three seconds.

## Product Purpose

`bmk` converts raw JavaScript into safe, browser-ready bookmarklets and pure minified JS in one seamless client-side workspace. Success means a user pastes code once, immediately sees the minified output and compression ratio with zero network wait or clutter, drags or copies the bookmarklet, and moves on.

## Positioning

Combines `caiorss.github.io/bookmarklet-maker`'s direct bookmarklet packaging with Toptal-grade JavaScript minification running 100% locally via Terser 5 inside a Web Worker: zero CORS failures, zero rate limits, offline-capable, privacy-preserving, automatic `void (async () => {})()` safety for top-level `await`, and one-click reverse decoding of existing `javascript:` URLs.

## Operating Context

Used daily inside a desktop browser alongside DevTools, docs, or code editors (frequently in split-screen or narrow tabs), and occasionally on mobile browsers to copy a `javascript:` URL or open a shared `#bmk=` link. Hosted as a static site on GitHub Pages (`https://meinhserht.github.io/bmk/`).

## Capabilities and Constraints

- **Core workflow (keep prominent):** Full-viewport split-pane JavaScript editor (CodeMirror 6) and output pane; instant 0ms Terser minification on paste (non-destructive: source stays readable); live debounced updates while typing; editable bookmarklet title; draggable bookmarklet link + Copy URL; 3 output views (`javascript:` URL, pure `Minified JS` + `.min.js` download, `HTML <a>` snippet); direct `Run Code` on the active tab; `Format` and `Clear`; one-click reverse decode banner when pasting `javascript:...`; compressed `#bmk=` Share Link (never auto-executes shared code); lightweight slide-over Examples drawer with concise 1-line descriptions; bilingual VI (default) / EN switch; OS-aware Light / Dark mode toggle.
- **Subtraction constraints:** Remove bloated SaaS cards, 4-tile stat dashboards, verbose explanatory paragraphs, giant below-the-fold example code dumps, and the Terser options panel completely (always run automatic optimal defaults: Auto IIFE + Async detection + Compact `encodeURI+#` + Terser compress/mangle/strip comments). Keep copy scannable and terse.
- **Technical constraints:** Static Vite + React + TypeScript + Tailwind CSS v4 + Terser Web Worker bundle; zero backend; WCAG AA contrast in both themes; `>= 44px` mobile touch targets; zero horizontal overflow on desktop (`1440x900`) and mobile (`390x844`).

## Brand Commitments

- Name: `bmk`
- Craft bar references (finish & ergonomics bar, not visual clones): Transform.tools, Squoosh, Vercel DevTools, Raycast.
- Anti-references (explicitly rejected from v1): warm cream/beige ground + terracotta/copper accent + IBM Plex font; nested rounded SaaS cards; 4-box telemetry stat grids; verbose marketing/helper prose; wall-of-cards Examples section.

## Evidence on Hand

- Real UTF-8 byte measurements (`TextEncoder`), live compression percentage, real Terser Web Worker execution time (`performance.now()`), and 10 working, unit-tested curated bookmarklet recipes (`src/data/examples.ts`).
- Absences not to fabricate: no user counts, no uptime claims, no testimonials, no fake benchmark comparisons.

## Product Principles

1. **Paste to grab in three seconds:** Open directly into the live working tool; zero hero banners or onboarding walls.
2. **Subtraction over chrome:** Every visible control, divider, and metric must earn its pixels by aiding a real decision.
3. **Scannable, terse copy:** Labels and hints stay crisp and brief; show live state rather than paragraphs of explanation.
4. **Honest, reversible states:** Never fabricate success, never silently overwrite pasted code, always separate empty/loading/error/ready states clearly.
5. **100% local privacy:** All minification, formatting, and share encoding run client-side without transmitting user scripts.

## Accessibility & Inclusion

WCAG 2.2 AA contrast (`>= 4.5:1` body text, `>= 3:1` UI boundaries), full keyboard operability (Tab, ARIA tablist arrows, Escape to close drawers/popovers), visible focus rings in both Light and Dark themes, `>= 44px` coarse-pointer targets, Copy URL alternative to dragging (WCAG 2.5.7), and `prefers-reduced-motion` support.
