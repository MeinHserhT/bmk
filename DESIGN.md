---
name: bmk
description: Carrier Manifest full-viewport split-pane JavaScript minifier and bookmarklet workbench.
colors:
  carrier-navy: "#0C2340"
  carrier-navy-dark: "#09172B"
  shell-text: "#FFFFFF"
  shell-muted: "#B6CCE4"
  shell-border: "#1F3B5C"
  shell-hover: "#173459"
  signal-red: "#C41E2B"
  signal-red-hover: "#A51722"
  signal-red-text: "#B91C28"
  signal-red-dark: "#F25762"
  signal-red-dark-hover: "#FF6E78"
  signal-red-dark-ink: "#0B0F17"
  paper-ground: "#FFFFFF"
  pane-alt: "#F6F8FB"
  subbar-surface: "#EDF1F6"
  rule-border: "#D2DCE8"
  rule-strong: "#647994"
  ink-primary: "#0F1E33"
  ink-muted: "#475A73"
  obsidian-ground: "#0E141D"
  obsidian-pane-alt: "#121A26"
  obsidian-subbar: "#172130"
  obsidian-border: "#253447"
  obsidian-text: "#EDF2F8"
  obsidian-muted: "#95A8C0"
  navy-tint: "#E6EEF8"
  navy-tint-dark: "#162842"
  navy-tint-dark-text: "#9BC4F5"
  status-ok: "#13653E"
  status-ok-bg: "#EBF7F0"
  status-ok-dark: "#6EE7B7"
  status-warn: "#92400E"
  status-warn-bg: "#FEF3C7"
  status-warn-dark: "#FCD34D"
  status-err: "#B41925"
  status-err-bg: "#FDECEC"
  status-err-dark: "#FCA5A5"
  meter-minified-dark: "#7CB2F5"
  syntax-fn-light: "#1D4ED8"
typography:
  brand-mark:
    fontFamily: "'Roboto Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  pane-heading:
    fontFamily: "'Hanken Grotesk', system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "-0.01em"
  drawer-row-title:
    fontFamily: "'Hanken Grotesk', system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "0em"
  ui-control:
    fontFamily: "'Hanken Grotesk', system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.33
    letterSpacing: "0em"
  code-editor:
    fontFamily: "'Roboto Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0em"
  data-metric:
    fontFamily: "'Roboto Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.33
    letterSpacing: "0em"
    fontFeature: "tnum"
  status-stamp:
    fontFamily: "'Roboto Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
    fontSize: "11px"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "0.06em"
    fontFeature: "tnum"
rounded:
  meter: "2px"
  control: "3px"
  tag: "4px"
  favicon: "8px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
components:
  header-shell:
    backgroundColor: "{colors.carrier-navy}"
    textColor: "{colors.shell-text}"
    typography: "{typography.brand-mark}"
    padding: "4px 16px"
    height: "48px"
  drag-tag:
    backgroundColor: "{colors.signal-red}"
    textColor: "{colors.shell-text}"
    typography: "{typography.ui-control}"
    rounded: "{rounded.tag}"
    padding: "0 14px"
    height: "36px"
  drag-tag-hover:
    backgroundColor: "{colors.signal-red-hover}"
  button-control:
    backgroundColor: "{colors.paper-ground}"
    textColor: "{colors.ink-primary}"
    typography: "{typography.ui-control}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "36px"
  input-title:
    backgroundColor: "{colors.pane-alt}"
    textColor: "{colors.ink-primary}"
    typography: "{typography.ui-control}"
    rounded: "{rounded.control}"
    padding: "0 10px"
    height: "36px"
  status-stamp:
    backgroundColor: "{colors.status-ok-bg}"
    textColor: "{colors.status-ok}"
    typography: "{typography.status-stamp}"
    rounded: "{rounded.control}"
    padding: "2px 7px"
  output-tab-active:
    backgroundColor: "{colors.navy-tint}"
    textColor: "{colors.carrier-navy}"
    typography: "{typography.data-metric}"
    padding: "0 10px"
    height: "34px"
---

# Design System: bmk

## Overview

**Creative North Star: "Carrier Manifest"**

`bmk` is designed like a precision air-freight manifest and dispatch console: crisp hairline rules, deep navy structural framing, stark paper-white working panes, and a single unmistakable Signal Red tag reserved for the draggable bookmarklet payload. Every surface is flush and edge-to-edge so developers drop in JavaScript, verify exact UTF-8 compression ratios in milliseconds, and drag or copy the result without visual ceremony.

The system deliberately rejects rounded SaaS cards, 4-tile metric dashboards, warm beige grounds, explanatory marketing prose, and configuration clutter. Complexity lives inside the Terser Web Worker rather than on the page, leaving two calm full-viewport panes separated by a single structural rule.

**Key Characteristics:**
- Edge-to-edge full-viewport desktop workbench (`100dvh`, zero outer gutters, zero footer chrome) with a flush 50/50 split between source editing and compiled output.
- High-contrast Deep Carrier Navy top shell paired with flat paper-white Light panes and calibrated obsidian Dark panes, both verified to WCAG 2.2 AA contrast.
- Single focal Signal Red draggable bookmarklet tag backed by a single-click Copy URL control for keyboard and touch parity.
- Inline Compression Proportion Meter combining tabular byte deltas, stamped monospace status badges, and a compositor-only `scaleX` bar in one 56px instrument strip.
- On-demand slide-over Examples drawer displaying concise one-line recipes without interrupting the main editing canvas.

## Colors

Cool maritime navy establishes structural authority, neutral blue-tinted whites and obsidian surfaces keep code legible for hours, and Signal Red highlights only the primary drag payload and active focus state.

### Primary
- **Carrier Navy** (`#0C2340` light / `#09172B` dark, `--shell-bg`): Full-width top shell header, primary minified segment in Light mode (`--meter-minified`), and favicon badge ground.
- **Signal Red** (`#C41E2B` light / `#F25762` dark, `--accent`): Focal draggable bookmarklet tag fill, keyboard `:focus-visible` outlines, caret color, active output tab bottom bar, and URL-encoding overhead segment (`--meter-url`). Hover shifts to `#A51722` (light) and `#FF6E78` (dark); foreground ink is `#FFFFFF` (light, 5.87:1) and `#0B0F17` (dark, 5.70:1).
- **Signal Red Text** (`#B91C28` light / `#F6747D` dark, `--accent-text`): Inline high-contrast accent label used for the editor Run action.
- **Navy Tint** (`#E6EEF8` / `#0C2340` light, `#162842` / `#9BC4F5` dark, `--navy-tint` / `--navy-tint-text`): Active output tab fill, active editor line gutter, text selection highlight, reverse-decode banner, and `ASYNC` / `PASTE` stamps.

### Neutral
- **Paper Ground & Obsidian Ground** (`#FFFFFF` light / `#0E141D` dark, `--ground`): Primary CodeMirror editing surface, Bookmarklet action bar, tab bar, and drawer canvas.
- **Pane Alt** (`#F6F8FB` light / `#121A26` dark, `--pane-alt`): Output panel body, CodeMirror line-number gutter, and title input fill.
- **Subbar Surface** (`#EDF1F6` light / `#172130` dark, `--subbar`): Editor toolbar, Compression Proportion Meter strip, and drawer header bar.
- **Hairline & Strong Rules** (`#D2DCE8` / `#647994` light, `#253447` / `#5F748F` dark, `--border` / `--border-strong`): Structural pane dividers (`--border`) and interactive control outlines meeting 3:1 non-text contrast (`--border-strong`).
- **Primary & Muted Ink** (`#0F1E33` / `#475A73` light, `#EDF2F8` / `#95A8C0` dark, `--text` / `--muted`): Body and code ink (>16:1 on ground) and secondary metadata labels (>6:1 on ground and subbars).
- **Shell Foreground & Chrome** (`#FFFFFF` / `#B6CCE4` / `#1F3B5C` / `#173459` light; `#F1F5FA` / `#9CB4D0` / `#1C314F` / `#132845` dark): Header text, muted tagline/GitHub label, button borders, and hover surfaces on the navy bar.

### Semantic Status
- **Status OK** (`#13653E` on `#EBF7F0` light; `#6EE7B7` on `#0C291D` dark): `READY` stamp, `< 2 KB` safe length stamp, positive compression savings delta, and copied-state confirmation.
- **Status Warn** (`#92400E` on `#FEF3C7` light; `#FCD34D` on `#2B200D` dark): `> 2 KB` bookmarklet length caution stamp and share-length advisory notice.
- **Status Error** (`#B41925` on `#FDECEC` light; `#FCA5A5` on `#321519` dark): `INVALID` syntax stamp, `>= 64 KB` length warning stamp, `.cm-error-line` highlight, and runtime error feedback.

### Named Rules
**The Single Signal Rule.** Reserve Signal Red (`--accent`) strictly for the draggable bookmarklet tag, focus rings, carets, active tab indicator, and URL-overhead meter segment so the eye always finds the drag payload first.

**The Tinted Ink Rule.** Never pair raw gray text over navy or tinted surfaces: use `--shell-muted` (`#B6CCE4` / `#9CB4D0`) on the navy shell and `--navy-tint-text` on `--navy-tint` to preserve hue coherence and WCAG AA contrast.

## Typography

**UI Sans & Monospace Code Fonts:** `Hanken Grotesk` (400, 500, 600, 700) provides crisp, compact geometric proportions for toolbars, tabs, and drawer rows, while `Roboto Mono` (400, 500, 600) handles JavaScript source, compiled URLs, tabular byte metrics, and stamped badges. Both load via Google Fonts with `display=swap` and are defined once in `@theme` (`--font-sans`, `--font-mono`).

### Hierarchy
- **Brand Mark** (`Roboto Mono`, 600, 14px / `0.875rem`, line-height 1.25, tracking `-0.02em`): Framed `bmk` monospace badge inside the single `<h1>` in the header shell.
- **Pane Heading** (`Hanken Grotesk`, 600, 14px / `0.875rem`, line-height 1.35, tracking `-0.01em`): Compact left-pane toolbar title and Examples drawer title.
- **UI Control & Input** (`Hanken Grotesk`, 500-600, 12px / `0.75rem`, line-height 1.33): Toolbar actions, bookmarklet title input, draggable tag label, and drawer filter buttons.
- **Code Editor & Output** (`Roboto Mono`, 400, 14px / `0.875rem` editor and 12px / `0.75rem` output textarea, line-height 1.6): Syntax-highlighted CodeMirror 6 buffer and selectable read-only output.
- **Data Metric** (`Roboto Mono`, 500-600, 12px / `0.75rem`, `tabular-nums`): Compression savings percentage, raw-to-minified byte delta, URL byte size, and millisecond compile duration.
- **Status Stamp** (`Roboto Mono`, 700, 11px, line-height 1.25, tracking `0.06em`, uppercase, `tabular-nums`): Technical manifest badges (`READY`, `PASTE`, `MINIFYING`, `INVALID`, `ASYNC`, `< 2 KB`, `> 2 KB`, `>= 64 KB`).

### Named Rules
**The Earned Monospace Rule.** Use `Roboto Mono` only for code, URLs, byte measurements, compile timing, and technical status stamps; keep prose labels, buttons, and descriptions in `Hanken Grotesk`.

## Layout

- **Desktop Viewport (`>= 1024px`, `lg`):** Locked full-viewport shell (`lg:h-dvh lg:overflow-hidden`) with a `48px` sticky navy `<header>` above a 2-column CSS grid (`lg:grid-cols-2`) split cleanly by a `1px` vertical `--border` rule. Both the left editor toolbar and right `BookmarkletBar` share an exact `53px` minimum height (`lg:min-h-[53px]`) so their bottom borders align flush at `y = 102px`.
- **Mobile & Tablet (`< 1024px`):** Single-column vertical flow (`min-h-dvh`, `overflow-x: clip`) stacking the editor pane (capped at `max(280px, 50dvh)` with internal scroll) above the Bookmarklet bar, Compression Meter, and Output panel.
- **Breakpoints:** `sm` (`640px`) switches button heights from mobile coarse-pointer targets (`44px`) to compact desktop density (`34px`-`36px`) and reveals the header tagline and GitHub link; `lg` (`1024px`) activates the locked two-column `100dvh` workbench.
- **Spacing Rhythm:** Tight control groups use `4px` (`gap-1`) and `6px` (`gap-1.5`); bar padding uses `8px`-`10px` vertical (`py-2` / `py-2.5`) by `16px` horizontal (`px-4`); pane internals use `12px`-`16px` padding.
- **Touch Targets:** Every mobile interactive control (`< 640px`) enforces `min-h-[44px]` (and `min-w-[44px]` for compact icon/language toggles) to meet WCAG 2.5.5 / coarse-pointer ergonomics.

## Elevation & Depth

The main workbench is strictly flat and ruled: hierarchy comes from calibrated surface shifts (`--shell-bg` -> `--subbar` -> `--ground` -> `--pane-alt`) and `1px` `--border` lines rather than drop shadows or floating cards. Depth is reserved exclusively for the transient slide-over Examples drawer overlay.

**Shadow Vocabulary:**
- `--drawer-shadow` (light): `-8px 0 24px rgba(12, 35, 64, 0.16)` applied to `.bmk-drawer-panel` alongside a `rgba(9, 23, 43, 0.45)` scrim backdrop.
- `--drawer-shadow` (dark): `-8px 0 28px rgba(0, 0, 0, 0.5)` applied to `.bmk-drawer-panel` to separate the drawer edge cleanly over obsidian panes.
- `--dialog-shadow` (light / dark): `0 12px 32px rgba(12, 35, 64, 0.22)` (light) and `0 16px 36px rgba(0, 0, 0, 0.55)` (dark) applied to centered `.bmk-dialog-panel` overlays.

### Named Rules
**The Zero-Card Rule.** Never wrap panes, editors, or metric strips in rounded cards or ambient box shadows; divide workbench regions with full-bleed `1px` `--border` rules and surface tone steps.

## Shapes

- **0px (Square Flush):** Main split panes, CodeMirror 6 editor container, output pane, and top shell bar meet edge-to-edge without rounded outer corners.
- **2px (`--rounded-meter`):** Hairline `6px`-tall Compression Proportion Meter track and fill layers.
- **3px (`--rounded-control`):** Crisp industrial chamfer for buttons, text inputs, header shell controls, `.bmk-stamp` status badges, and drawer category filters.
- **4px (`--rounded-tag`):** Focal `.bmk-drag-tag` bookmarklet payload and `.skip-link`, slightly softer than utility buttons to signal grabbability.
- **8px (`--rounded-favicon`):** Square-cornered `64x64` SVG favicon badge with clipped Signal Red bottom bar.
- **Borders:** `1px solid var(--border)` for structural pane dividers, `1px solid var(--border-strong)` for control boundaries, `1.5px solid currentColor` for `.bmk-stamp` badges, and `2px solid var(--accent)` for active tab underlines and `:focus-visible` rings.

## Components

### Top Shell Header (`Header.tsx`)
Anchors the workbench in Deep Carrier Navy without consuming vertical reading space.
- Full-width `min-h-[48px]` sticky bar (`--shell-bg`, `1px` bottom `--shell-border`), `px-2.5 sm:px-4`.
- Left: monospace `bmk` badge (`3px` radius, `--shell-hover` fill) inside `<h1>` plus muted tagline (`hidden sm:inline`).
- Right `<nav aria-label="Primary">`: Examples drawer toggle (`#btn-examples-drawer` with live count, flips to `--navy-tint` / `--navy-tint-text` when open), Share link button (flips to `--status-ok-bg` / `--status-ok` when copied), GitHub link (`sm:inline-flex`), `VI`/`EN` language button, and Light/Dark theme icon button.
- Focus rings inside the dark header override to `--shell-text` for crisp contrast against `--shell-bg`.

### Focal Bookmarklet Tag & Action Bar (`BookmarkletBar.tsx`)
Turns compiled code into a tangible draggable payload with single-click URL copy and browser bookmark export.
- Flush top strip (`lg:min-h-[53px]`, `px-4 py-2`, `--ground` with bottom `--border`).
- Left-to-right inline row: square `#btn-favicon-picker` trigger (`36px` desktop / `44px` mobile, `3px` radius, showing the live `18x18` PNG favicon or `GlobeIcon`), `#bmk-title-input` (`--pane-alt`, `--border-strong`, `3px` radius), focal `.bmk-drag-tag` (`--accent` fill, `--accent-ink` text, `4px` radius, `cursor: grab`, hover `--accent-hover`, active `cursor: grabbing` + `translateY(1px)`, embedding the live `16x16` favicon with a subtle `55%` `--accent-ink` `1px` outline for same-hue separation), `#btn-copy-bookmarklet` (WCAG 2.5.7 alternative), and compact `#btn-download-bookmarks` (`.html`, shifting to `--navy-tint` when a custom favicon is active).
- Disabled state renders a muted `aria-disabled="true"` `--subbar` tag (`cursor: not-allowed`, `opacity: 0.6`).

### Favicon Picker Dialog (`FaviconPicker.tsx`)
Lets users craft or rasterize 32×32 PNG bookmarklet icons without clipping inside split panes.
- Root-level fixed overlay (`position: fixed`, `bg-[#09172B]/45` scrim, `max-w-[460px]`, `4px` radius, `--dialog-shadow`) with `Escape`/backdrop close, `Tab` focus trap, and focus restoration to `#btn-favicon-picker`.
- Includes drag-and-drop upload (`#favicon-dropzone`), clipboard image paste, `32x32` `.bmk-favicon-checker` preview, inline Letter Badge builder (2-grapheme initials, Rounded/Circle/Square shapes, 8 WCAG AA palette swatches + custom color input, Auto/White/Dark ink modes), live `16x16` bookmarks-bar preview, and a direct Netscape `Bookmarks .html` download button in the footer.

### Compression Proportion Meter & Status Stamps (`CompressionMeter.tsx`)
Replaces bloated multi-card dashboards with one live horizontal dispatch gauge.
- Compact `--subbar` strip (`px-4 py-2.5`, bottom `--border`, `aria-live="polite"`).
- Top row: monospace `tabular-nums` savings delta (`-36.0%` in `--status-ok`), `raw -> minified` bytes, and `URL` byte total on the left; `.bmk-stamp` badges (`1.5px solid`, `3px` radius, `11px` uppercase bold) for compile state, `ASYNC`, and length safety (`< 2 KB`, `> 2 KB`, `>= 64 KB`) plus millisecond timing on the right.
- Bottom row: `6px`-tall proportional bar (`--meter-track`, `2px` radius) layering `--meter-url` and `--meter-minified` fills animated purely via compositor `transform: scaleX(...)` (`240ms cubic-bezier(0.16, 1, 0.3, 1)`).

### CodeMirror 6 Source Pane (`CodeEditor.tsx`)
Provides distraction-free editing with non-destructive zero-latency paste minification.
- Flat full-height left column (`--ground`), topped by a `lg:min-h-[53px]` `--subbar` toolbar with `Paste`, `Format`, Signal Red `Run`, and `Clear` controls.
- Custom Carrier Manifest syntax highlight tables for Light (`#0C2340` bold keywords, `#13653E` strings, `#B91C28` numbers/booleans, `#1D4ED8` functions, `#64748B` italic comments) and Dark (`#7CB2F5` bold keywords, `#6EE7B7` strings, `#F6747D` numbers/booleans, `#FCD34D` functions, `#7C8FA6` italic comments).
- Gutter in `--pane-alt` (`tabular-nums`), active gutter in `--navy-tint`, active line in 55% `--navy-tint` mix, syntax error lines highlighted with `--status-err-bg`, and `2px` `--accent` inset focus outline.

### Output Tab Panel (`OutputPanel.tsx`)
Displays compiled bookmarklet URLs, pure minified JS, HTML anchor snippets, and browser-importable Netscape Bookmarks HTML cleanly.
- Seamless `--pane-alt` fill with a `--ground` tab bar (`role="tablist"`, Left/Right/Home/End keyboard navigation) across 4 tabs: `javascript: URL`, `Minified JS`, `HTML <a>`, and `Bookmarks .html`.
- Every tab renders as a `3px`-radius bordered button (`1px solid var(--border-strong)` on `--ground` when inactive, shifting to `--subbar` and `--navy-tint-text` border on hover); the active tab uses `--navy-tint` fill, `--navy-tint-text` border and label, and an inset `2px` bottom `--accent` bar. Contextual `.min.js` download, `Bookmarks .html` download, and Copy buttons sit flush right.
- Full-height read-only `#output-code-textarea` fills remaining vertical space (with a compact `#bookmarks-import-guide` strip beneath on the `Bookmarks .html` tab); `#output-empty-state`, `#output-error-state` (with `INVALID` stamp and line/column indicator), and `#output-loading-state` render as compact, self-sized blocks anchored cleanly at the top of the panel.

### Slide-Over Examples Drawer (`ExamplesDrawer.tsx`)
Keeps 10 curated bookmarklet recipes one click away without adding page scroll.
- Right-anchored `max-w-[420px]` modal dialog (`role="dialog"`, `aria-modal="true"`, focus trap, Escape/backdrop dismiss, focus restored to `#btn-examples-drawer` on close).
- Enters via compositor-only `bmk-drawer-slide-in` (`translateX(24px) -> 0`, `opacity: 0 -> 1`, `220ms cubic-bezier(0.16, 1, 0.3, 1)`).
- Category filter buttons (`aria-pressed`) above a dense `divide-y` `--border` list where each row pairs a title, terse one-line description (`<= 55` chars), compact `.bmk-drag-tag`, and Load button.

## Do's and Don'ts

### Do:
- **Do** use semantic CSS custom properties (`--ground`, `--pane-alt`, `--subbar`, `--border`, `--text`, `--accent`) and `@theme` font variables (`var(--font-sans)`, `var(--font-mono)`) so Light and Dark modes stay synchronized without duplicated font stacks.
- **Do** align desktop split-pane top toolbars at `lg:min-h-[53px]` so horizontal rules run continuously across the `1px` center divider.
- **Do** enforce `min-h-[44px]` on all interactive controls below `640px` and compact `34px`-`36px` heights from `sm:` upward.
- **Do** animate meter bars and drawer entrances strictly with GPU-composited `transform` and `opacity` using `cubic-bezier(0.16, 1, 0.3, 1)`, honoring `prefers-reduced-motion: reduce`.
- **Do** pair every draggable bookmarklet link with a keyboard- and touch-accessible Copy URL button and crisp `:focus-visible` rings (`2px solid var(--accent)` on light/dark panes, `--shell-text` on the navy header).

### Don't:
- **Don't** wrap editor panes, outputs, or metrics in rounded SaaS cards, 4-tile stat grids, or soft drop shadows.
- **Don't** introduce warm cream grounds, terracotta accents, IBM Plex fonts, or em dashes (`U+2014`) into UI copy or metadata.
- **Don't** add below-the-fold example code dumps, multi-paragraph helper copy, or a Terser configuration panel to the workbench chrome.
- **Don't** stretch empty or syntax-error states to fill the entire viewport height with centered blank space; keep them compact and top-anchored under the tab bar.
- **Don't** use raw gray text over navy or tinted surfaces, or remove browser focus outlines.
