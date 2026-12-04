import type { Lang } from '#lib/i18n.ts';

export interface SearchIndexPost {
  title: string;
  description: string;
  slug: string;
  /** YYYY-MM-DD */
  date: string;
}

export type SearchIndex = Record<Lang, SearchIndexPost[]>;

let pending: Promise<SearchIndex> | null = null;

/**
 * `/search-index.json`, fetched once per page load on first use (command
 * palette open, terminal `ls`/`open`). A failure clears the memo so the next
 * call retries. Same-origin static file: nothing leaves the device.
 */
export function loadSearchIndex(): Promise<SearchIndex> {
  pending ??= fetch('/search-index.json')
    .then((res) => {
      if (!res.ok) throw new Error(`search index ${res.status}`);
      return res.json() as Promise<SearchIndex>;
    })
    .catch((error: unknown) => {
      pending = null;
      throw error;
    });
  return pending;
}
