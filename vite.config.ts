import { createHash } from 'node:crypto';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { featuredBooks, libraryTitles } from './src/data/books';
import { profile } from './src/data/profile';

/** The live address (also in the og: tags in index.html, Header.tsx and PrintList.tsx). The domain itself is set in GitHub: Settings > Pages. */
const SITE = 'https://mohammad-shoman.com/';

/**
 * Helps Google: writes the author and the full book list into the page as structured data
 * (built from the same data the site shows, so it stays in step), plus sitemap.xml.
 */
function seo(): Plugin {
  const person = {
    '@type': 'Person',
    '@id': SITE + '#person',
    name: profile.name,
    url: SITE,
    birthDate: profile.birth.iso,
    birthPlace: { '@type': 'Place', name: profile.birth.place },
    description: profile.noorDescription,
  };
  const featuredByTitle = new Map(featuredBooks.map((b) => [b.title, b]));
  const books = libraryTitles.map((t, i) => {
    const f = featuredByTitle.get(t.title);
    return {
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'Book',
        name: t.title,
        url: SITE + '#book=' + encodeURIComponent(t.slug),
        ...(t.cover ? { image: SITE + t.cover } : {}),
        inLanguage: 'ar',
        author: { '@id': SITE + '#person' },
        sameAs: [t.noorUrl, t.driveUrl].filter(Boolean),
        ...(f?.publisher ? { publisher: { '@type': 'Organization', name: f.publisher } } : {}),
        ...(f?.summary ? { description: f.summary } : {}),
      },
    };
  });
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': SITE + '#site', url: SITE, name: profile.name, inLanguage: 'ar', about: { '@id': SITE + '#person' } },
      person,
      { '@type': 'ItemList', name: 'مؤلفات ' + profile.name, numberOfItems: books.length, itemListElement: books },
    ],
  };
  const json = JSON.stringify(graph).replace(/</g, '\\u003c');
  return {
    name: 'seo',
    transformIndexHtml: (html) => html.replace('<!--seo-data-->', `<script type="application/ld+json">${json}</script>`),
    generateBundle() {
      const today = new Date().toISOString().slice(0, 10);
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${SITE}</loc><lastmod>${today}</lastmod></url>\n</urlset>\n`,
      });
    },
  };
}

/**
 * Offline copy for the installed app: writes sw.js next to index.html.
 * - The page itself: from the network when online, the saved copy when offline.
 * - App files (hashed, never change): saved at install. Covers: saved in the background after that.
 * - Fonts: saved the first time they load. Drive / Noor and other sites are never touched.
 * A new build has a new version name, so the old saved files are dropped once no old tab is open.
 */
function offline(): Plugin {
  return {
    name: 'offline',
    apply: 'build',
    generateBundle(_, bundle) {
      const files = Object.keys(bundle).filter((n) => !n.endsWith('.map') && n !== 'sitemap.xml' && !n.endsWith('.html') && !/^assets\/map-/.test(n) && !/pdf/i.test(n));
      const shell = ['./', ...files, 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
      const covers = (readdirSync('public/covers', { recursive: true }) as string[]).map((n) => n.replace(/\\/g, '/')).filter((n) => /\.(jpe?g|png|webp)$/.test(n)).sort().map((n) => 'covers/' + n);
      const version = 'shoman-' + createHash('sha1').update(JSON.stringify([shell, covers])).digest('hex').slice(0, 10);
      const sw = `// written by vite.config.ts (offline plugin). Do not edit.
const V = ${JSON.stringify(version)};
const SHELL = ${JSON.stringify(shell)};
const COVERS = ${JSON.stringify(covers)};
const FONTS = 'shoman-fonts';

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL)));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('shoman-') && k !== V && k !== FONTS).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
  // covers: in the background, one by one, skipping ones already saved
  caches.open(V).then(async (c) => {
    for (const u of COVERS) { try { if (!(await c.match(u))) await c.add(u); } catch (_) { /* try again next time */ } }
  });
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (req.mode === 'navigate' && url.origin === location.origin) {
    e.respondWith(
      fetch(req)
        .then((res) => { if (res.ok && !url.pathname.endsWith('/map.html')) { const copy = res.clone(); caches.open(V).then((c) => c.put('./', copy)); } return res; })
        .catch(() => caches.match('./', { cacheName: V, ignoreVary: true })),
    );
    return;
  }

  if (url.origin === location.origin) {
    e.respondWith(
      caches.match(req, { ignoreSearch: true, ignoreVary: true }).then((hit) => hit || fetch(req).then((res) => {
        if (res.ok && url.pathname.includes('/covers/')) { const copy = res.clone(); caches.open(V).then((c) => c.put(req, copy)); }
        return res;
      })),
    );
    return;
  }

  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(
      caches.open(FONTS).then(async (c) => {
        const hit = await c.match(req, { ignoreVary: true });
        const net = fetch(req).then((res) => { if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; }).catch(() => hit);
        return hit || net;
      }),
    );
  }
});
`;
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: sw });
    },
  };
}

// base './' so the build works on GitHub Pages sub-paths as well as Netlify / Vercel.
export default defineConfig({
  base: './',
  // JSX goes through src/lib/jsx, which shows every number in Arabic numerals
  resolve: { alias: { '@arabic-jsx': fileURLToPath(new URL('./src/lib/jsx', import.meta.url)) } },
  plugins: [react({ jsxImportSource: '@arabic-jsx' }), seo(), offline()],
  build: {
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      input: ['index.html', 'map.html'],
      output: {
        manualChunks: {
          gsap: ['gsap', 'lenis'],
        },
      },
    },
  },
});
