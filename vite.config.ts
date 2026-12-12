import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { featuredBooks, libraryTitles } from './src/data/books';
import { profile } from './src/data/profile';

/** The live address. Update it if the site moves to its own domain (also og: tags in index.html and public/robots.txt). */
const SITE = 'https://ayoub-abuhamdeh.github.io/MohammadShoman/';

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
        image: SITE + t.cover,
        inLanguage: 'ar',
        author: { '@id': SITE + '#person' },
        sameAs: t.noorUrl,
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

// base './' so the build works on GitHub Pages sub-paths as well as Netlify / Vercel.
export default defineConfig({
  base: './',
  plugins: [react(), seo()],
  build: {
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        manualChunks: {
          gsap: ['gsap', 'lenis'],
        },
      },
    },
  },
});
