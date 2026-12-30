/**
 * Runs in the deploy workflow, after the build: copies the books' PDFs from Drive into dist/pdf,
 * so the site can open a book on an exact page (Drive's own viewer cannot be told a page).
 * The permanent copy is the "books" release of this repository: the workflow puts its files in the cache folder first,
 * so only books that are not in it yet are taken from Drive (and then added to it by scripts/backup-books.sh).
 * books-fixed/<Drive id>.pdf wins over both: the right file for a book whose Drive file is another book by mistake.
 * A file that fails is skipped: that book opens in Drive's viewer instead.
 */
import { appendFileSync, copyFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';

const FIXED = 'books-fixed', CACHE = '.pdf-cache', OUT = 'dist/pdf';
const MAX_TOTAL = 850 * 1024 * 1024; // GitHub Pages sites are limited to 1 GB
mkdirSync(CACHE, { recursive: true });
mkdirSync(OUT, { recursive: true });

const ids = [...new Set(readFileSync('src/data/drive.ts', 'utf8').match(/(?<=')1[A-Za-z0-9_-]{30,34}(?=')/g))];
let fresh = 0;

async function get(id) {
  const file = `${CACHE}/${id}.pdf`;
  if (existsSync(`${FIXED}/${id}.pdf`)) { copyFileSync(`${FIXED}/${id}.pdf`, file); return; }
  if (existsSync(file)) return;
  for (let n = 1; n <= 3; n++) {
    try {
      const r = await fetch(`https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t`, { signal: AbortSignal.timeout(120000) });
      const b = Buffer.from(await r.arrayBuffer());
      if (!r.ok || b.subarray(0, 1024).indexOf('%PDF') < 0) throw new Error(`HTTP ${r.status}, not a PDF`);
      writeFileSync(file, b);
      fresh++;
      return;
    } catch (e) {
      if (n === 3) console.log(`::warning::PDF ${id}: ${e.message}`);
      else await new Promise((ok) => setTimeout(ok, n * 4000));
    }
  }
}

const queue = [...ids];
await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) await get(queue.shift()); }));

const ready = [];
let total = 0;
for (const id of ids) {
  const file = `${CACHE}/${id}.pdf`;
  if (!existsSync(file)) continue;
  const size = statSync(file).size;
  if (total + size > MAX_TOTAL) { console.log(`::warning::PDF ${id} left out: size limit`); continue; }
  total += size;
  copyFileSync(file, `${OUT}/${id}.pdf`);
  ready.push(id);
}
writeFileSync(`${OUT}/list.json`, JSON.stringify(ready));
console.log(`${ready.length} of ${ids.length} PDFs, ${(total / 1048576).toFixed(0)} MB, ${fresh} new`);
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `fresh=${fresh}\n`);
