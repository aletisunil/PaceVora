# PaceVora

A focused RSVP (Rapid Serial Visual Presentation) speed reader. Words flash one
at a time at a fixed anchor point so your eyes never have to move — paste text,
import an article URL, or drop in a `.txt`, `.md`, `.pdf`, `.epub`, or `.docx`
file and read at your pace.

## Features

### Reading

- **RSVP playback** — words appear one at a time at a fixed Optimal Recognition
  Point (ORP), so your eyes stay still while text flows past them.
- **Speed control** — 100–1000 WPM in 25 WPM steps. Tweak on the fly with
  the speed control or arrow keys.
- **Chunked reading** — show 1, 2, 3, 4, or 5 words per tick when you want more
  context per frame.
- **Horizontal or vertical layout** — pick whichever direction your eyes
  prefer.
- **Word size** — Small, Normal, Large, or X-Large.
- **Smart pacing**
  - *Pause at punctuation* — adds a beat after `.`, `!`, `?`, `…` for natural
    rhythm.
  - *Slow on long words* — words over 8 letters get 1.5× the time.
- **Pause/resume preserves remaining time** — resuming doesn't restart the
  current word.

### Focus aids

- **Reading anchor** — fix the ORP letter at a constant column so your eyes
  never track sideways.
- **Highlight anchor letter** — color the ORP letter in your choice of blue,
  cyan, amber, green, red, or white.
- **Focus guides** — subtle tick marks above and below the anchor column.

### Inputs

- **Paste** — paste any text directly.
- **URL import** — paste an article link. The server fetches it and extracts
  main content with [Defuddle](https://github.com/kepano/defuddle). Includes an
  SSRF guard that blocks private/loopback addresses and a 15s fetch timeout.
- **File upload** — supports:
  - `.txt` / `.md` — read directly.
  - `.pdf` — extracted **in the browser** via `pdfjs-dist` in a Web Worker,
    with per-page streaming progress.
  - `.epub` — extracted **in the browser** via JSZip + linkedom, with chapter
    progress.
  - `.docx` — extracted **in the browser** via `mammoth` in a Web Worker.
  - 25 MB file size cap.
- **Title and author** — real metadata is extracted from URL articles and
  EPUBs; uploaded files fall back to the filename. Whatever is available is
  shown above the reader.
- **Resume last book** — the most recently opened file is cached in IndexedDB
  so it's available on your next visit.

### Playback controls

- Play / pause, next / previous word, restart.
- **Progress scrubber** — drag to jump anywhere in the text.
- **Preview pane** — see surrounding context; click a word to seek to it.
- **Top progress bar** — at-a-glance position in the document.
- **Page indicator** — for PDFs / EPUBs / DOCX, step between pages or
  chapters.

### Appearance

- **Four themes** — Midnight, Candle, Daylight, Cosmos.
- **Accent color** — six choices, separate from the anchor letter color.

### Persistence

- All settings (speed, layout, theme, toggles, colors) persist to
  `localStorage` via Zustand's `persist` middleware, with versioned migrations.

### Keyboard shortcuts

| Key      | Action                |
| -------- | --------------------- |
| `Space`  | Play / Pause          |
| `←` / `→`| Previous / Next word  |
| `↑` / `↓`| Speed up / Slow down  |
| `R`      | Restart from start    |
| `Esc`    | Close drawer / dialog |

Shortcuts are ignored while typing in inputs, textareas, or contenteditable
fields. The `?` button in the header opens an in-app shortcut reference.

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

- `npm run dev` — Next.js dev server
- `npm run build` — production build
- `npm run start` — start the production build
- `npm run lint` — ESLint

## Tech stack

- **Next.js 16** (App Router) · **React 19** · **TypeScript**
- **Tailwind CSS v4**
- **Zustand** for state + persistence
- **Defuddle** + **linkedom** for URL article extraction
- **pdfjs-dist** for in-browser PDF text extraction (Web Worker, streamed
  progress)
- **JSZip** + **linkedom** for in-browser EPUB extraction
- **mammoth** for in-browser DOCX extraction
- **IndexedDB** for caching the last opened book
- **lucide-react** for icons
- Inter (sans) + Lora (serif) via `next/font`

## Project layout

```
app/
  api/extract/         URL → article text (Node, SSRF-guarded)
  page.tsx             Main reader UI
components/
  reader/              Display, controls, preview, scrubber, progress, pages
  input/               Paste / URL / Upload entry points
  settings/            Drawer, theme + color pickers
lib/
  rsvp/                Tokenization, ORP, timing, playback engine (RAF-driven)
  extract/             PDF / EPUB / DOCX / HTML → text helpers + Web Workers
  storage/             IndexedDB cache for the last opened book
store/                 Zustand stores (reader state, persisted settings)
types/                 Shared TypeScript types
```

## Deploy

Deploys to Vercel with defaults — no extra configuration required. The URL
extraction route uses the Node runtime; PDF, EPUB, and DOCX extraction all run
in the browser via Web Workers.
