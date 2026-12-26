/** Open a book on one page: the result of a search inside the books. */
export const OPEN_PAGE = 'open-page';
export interface OpenPageDetail { title: string; driveUrl: string; page: number }
export const openPage = (detail: OpenPageDetail) => window.dispatchEvent(new CustomEvent<OpenPageDetail>(OPEN_PAGE, { detail }));

export const driveId = (url?: string) => url?.match(/\/file\/d\/([^/?#]+)/)?.[1] ?? null;

let list: Promise<Set<string>> | null = null;
/** Books whose PDF was copied next to the site (scripts/fetch-pdfs.mjs). */
export function hostedPdfs(): Promise<Set<string>> {
  list ??= fetch('pdf/list.json')
    .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
    .then((ids: string[]) => new Set(ids))
    .catch(() => { list = null; return new Set<string>(); });
  return list;
}
