# بورتفوليو الشيخ محمد شومان الرملي

Single-page Arabic (RTL) portfolio site. Static build, no backend, no analytics.

Source of truth for all content: `01-verified-content.md` (facts) and `02-website-sections.md` (sections). The build spec is `03-claude-code-prompt.md`.

## Stack

Vite + React 18 + TypeScript · Tailwind CSS · GSAP + ScrollTrigger · Lenis · React Three Fiber + drei · Framer Motion · Google Fonts: Aref Ruqaa (calligraphy: name, covers), Reem Kufi (Kufic headings), Noto Naskh Arabic (body).

## Run

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # type-check + production build into dist/
npm run preview   # serve dist/ locally
```

## Deploy

`dist/` is plain static files. `vite.config.ts` uses `base: './'`, so it works at a domain root or a sub-path.

- **Netlify:** build command `npm run build`, publish directory `dist`.
- **Vercel:** framework preset "Vite" (build `npm run build`, output `dist`).
- **GitHub Pages:** run `npm run build` and publish `dist/` (for example with the `actions/deploy-pages` workflow, or push `dist` to a `gh-pages` branch).

## Project layout

```
src/
  data/          typed data built from 01-verified-content.md
    profile.ts     identity, birth, stats
    timeline.ts    10 milestones (§5), character stage, upload-date flag
    books.ts       9 featured books (§6) + 97 noor-book listings (§8); categories inferred from titles
    manuscripts.ts 2005 status lists (§7)
    teachers.ts    teachers / student / group nodes
    noorLinks.ts   each title's own noor-book page (read from the author pages S1–S3 on 12 Dec 2026)
    sources.ts     S1–S15 (there is no S8 in the source file)
  components/    one file per section (Hero, Timeline + LifeCharacter, Bookshelf + BookshelfCanvas, Library, …)
  lib/           hooks, smooth scroll, Arabic search normalisation, canvas cover textures
```

## Behaviour notes

- **Timeline:** on desktop the section is pinned and vertical scroll moves the track; 1958 starts on the right. On screens under 768px it becomes a swipe/scroll-snap strip. With `prefers-reduced-motion` it is a static vertical list. The gear button hides the character (stored in `localStorage` as `hideCharacter`).
- **Bookshelf:** the 3D canvas loads lazily as you approach it. Without WebGL, or with reduced motion, the featured books show as a 2D grid with the same detail panel.
- **Islamic ornament layer:** `src/components/Ornaments.tsx` (rosette medallion, mihrab arch, hanging lanterns, drifting stars, section-title ornament, arabesque band). Strokes draw in when a section enters the view. All motion stops with reduced motion.
- **Book covers:** `BookCover.tsx` draws a cover for every book (the sources have no cover scans). To use a real scan for a featured book, put it in `public/covers/` and set `coverImage: 'covers/name.jpg'` in `books.ts`. The 2D card, the detail panel and the 3D shelf will then use it.
- **QA switches:** `?motion=reduce` acts like prefers-reduced-motion, and `?webgl=0` forces the no-WebGL fallback.
- **Numerals:** Eastern Arabic numerals only for years in the large timeline headings; Western numerals everywhere else.
- **Intro:** shown once per browser session (`sessionStorage`), skipped with reduced motion.

## Before publishing

- `src/data/books.ts`: the title "سوف تعلمون" is shown as written in the verified file; Noor itself titles it "سوغ تعلمون" (likely a typo there). Confirm which to show.
- `src/components/SourcesFooter.tsx`: replace the contact placeholder.
- Library categories are inferred from titles only (noted on the page).
