# MohammadShoman (محمد شومان الرملي)

Arabic profile + library site for author Mohammad Shoman. Vite + React + TS + Tailwind, three.js (react-three-fiber), framer-motion.

## Map
- `src/App.tsx` → `src/components/*` (Hero, Timeline, Library, Bookshelf*, TextSearch, ...).
- `src/data/*.ts` — books, quotes, covers, links. `src/lib/*` — helpers (arabic, textSearch, hooks...).
- `public/text/books.json` (25 MB) — full book text for search. Never Read; peek `head -c 400`.
- `public/covers/**` — images. Don't open.
- `vite.config.ts` — `base: './'`. `.github/workflows/deploy.yml` — push to `main` builds + deploys.

## Run
- `npm run dev` (port 5173) · `npm run build` (tsc + vite) · `npm run preview`
- Check work with `npm run build 2>&1 | tail -30`.

## Token rules
- Reply caveman style by default (skill `caveman`). Code, commands, commits stay normal.
- No preamble, no step recap, no restating the question. Result + any caveat.
- Read only what task needs: `grep -n` / Grep first, then Read with offset+limit. Never Read big data files (denied in `.claude/settings.json`); peek with `head -c 400 FILE`.
- Edit, don't rewrite: smallest Edit that works. Never re-print a whole file.
- Don't re-read a file you just edited or already have in context.
- Batch independent tool calls in one turn.
- Pipe noisy output: `| tail -40`, `| head`, `--quiet`. No full logs.
- Don't explore the repo unprompted; the map above is enough to start.
- Long session → skill `handoff`, then `/clear`.
