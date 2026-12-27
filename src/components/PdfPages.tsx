import { useEffect, useRef, useState } from 'react';
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
import workerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';
import type { PDFDocumentProxy } from 'pdfjs-dist';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

/** One page: an empty sheet of the right size until it comes near the screen, then drawn; cleared again when far away. */
function Page({ doc, n, ratio, root }: { doc: PDFDocumentProxy; n: number; ratio: number; root: HTMLElement }) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [own, setOwn] = useState(ratio);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { root, rootMargin: '120% 0px' });
    io.observe(box.current!);
    return () => io.disconnect();
  }, [root]);
  useEffect(() => {
    if (!near) return;
    let off = false;
    let task: { cancel: () => void } | null = null;
    const canvas = document.createElement('canvas');
    canvas.className = 'block h-full w-full';
    void (async () => {
      try {
        const page = await doc.getPage(n);
        if (off || !box.current) return;
        const base = page.getViewport({ scale: 1 });
        setOwn(base.height / base.width);
        const view = page.getViewport({ scale: (box.current.clientWidth * Math.min(2.5, Math.max(1.5, window.devicePixelRatio || 1))) / base.width });
        canvas.width = view.width; canvas.height = view.height;
        const t = page.render({ canvasContext: canvas.getContext('2d')!, viewport: view });
        task = t;
        await t.promise;
        if (!off) box.current?.replaceChildren(canvas);
      } catch { /* cancelled, or this page could not be drawn: the empty sheet stays */ }
    })();
    const el = box.current;
    return () => { off = true; task?.cancel(); el?.replaceChildren(); canvas.width = 0; };
  }, [near, doc, n]);
  return <div ref={box} data-page={n} className="mx-auto mb-3 w-full max-w-3xl bg-white shadow-md" style={{ aspectRatio: `1 / ${own}` }} aria-label={`صفحة ${n}`} role="img" />;
}

/** The book's PDF as one long scroll, opened on `page`. Only the parts needed for the pages on screen are downloaded. */
export default function PdfPages({ url, page, onPage, onError }: { url: string; page: number; onPage: (n: number, total: number) => void; onError: () => void }) {
  const [root, setRoot] = useState<HTMLDivElement | null>(null);
  const [doc, setDoc] = useState<{ pdf: PDFDocumentProxy; ratio: number } | null>(null);
  const cb = useRef({ onPage, onError }); cb.current = { onPage, onError };

  useEffect(() => {
    let off = false;
    const task = pdfjs.getDocument({ url: new URL(url, document.baseURI).href, disableAutoFetch: true, disableStream: true, standardFontDataUrl: new URL('pdfjs/standard_fonts/', document.baseURI).href, cMapUrl: new URL('pdfjs/cmaps/', document.baseURI).href });
    task.promise
      .then(async (pdf) => {
        const v = (await pdf.getPage(Math.min(page, pdf.numPages))).getViewport({ scale: 1 });
        if (!off) setDoc({ pdf, ratio: v.height / v.width });
      })
      .catch(() => { if (!off) cb.current.onError(); });
    return () => { off = true; void task.destroy(); };
  }, [url, page]);

  useEffect(() => {
    if (!doc || !root) return;
    const total = doc.pdf.numPages;
    const target = Math.min(page, total);
    let touched = false;
    const go = () => {
      const el = root.querySelector<HTMLElement>(`[data-page="${target}"]`);
      if (el && !touched) root.scrollTop += el.getBoundingClientRect().top - root.getBoundingClientRect().top - 8;
    };
    go();
    // pages of another size above may still move it a little: hold the place until the reader scrolls
    const ro = new ResizeObserver(go);
    root.querySelectorAll('[data-page]').forEach((p) => ro.observe(p));
    const hand = () => { touched = true; };
    const on = () => {
      const mid = root.getBoundingClientRect().top + root.clientHeight / 3;
      const pages = root.querySelectorAll<HTMLElement>('[data-page]');
      let lo = 0, hi = pages.length - 1;
      while (lo < hi) { const m = (lo + hi) >> 1; if (pages[m].getBoundingClientRect().bottom < mid) lo = m + 1; else hi = m; }
      cb.current.onPage(lo + 1, total);
    };
    on();
    for (const e of ['touchstart', 'wheel', 'pointerdown', 'keydown']) root.addEventListener(e, hand, { passive: true });
    root.addEventListener('scroll', on, { passive: true });
    return () => {
      ro.disconnect();
      for (const e of ['touchstart', 'wheel', 'pointerdown', 'keydown']) root.removeEventListener(e, hand);
      root.removeEventListener('scroll', on);
    };
  }, [doc, root, page]);

  return (
    <div ref={setRoot} tabIndex={0} className="absolute inset-0 overflow-y-auto overscroll-contain p-2 outline-none [overflow-anchor:none]" style={{ background: 'var(--bg-2)' }}>
      {!doc && <p className="absolute inset-0 grid place-items-center text-sm muted" aria-live="polite">جارٍ فتح الصفحة…</p>}
      {doc && root && Array.from({ length: doc.pdf.numPages }, (_, i) => <Page key={i} doc={doc.pdf} n={i + 1} ratio={doc.ratio} root={root} />)}
    </div>
  );
}
