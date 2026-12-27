/** Prints { Drive id: book title safe for a file name }, from the site's own data. */
import { build } from 'esbuild';

const out = await build({ entryPoints: ['src/data/books.ts'], bundle: true, format: 'esm', platform: 'node', write: false, logLevel: 'error' });
const { libraryTitles, featuredBooks } = await import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64'));
const id = (u) => u?.match(/\/d\/([^/?#]+)/)?.[1];
const clean = (s) => s.replace(/[\\/:*?"<>|]/g, ' ').replace(/\s+/g, ' ').trim().replace(/\.+$/, '');
const names = {};
for (const b of [...libraryTitles, ...featuredBooks]) {
  if (id(b.driveUrl)) names[id(b.driveUrl)] ??= clean(b.title);
  for (const x of b.extras ?? []) if (id(x.url)) names[id(x.url)] ??= clean(`${b.title} - ${x.label}`);
}
console.log(JSON.stringify(names, null, 1));
