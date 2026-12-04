import { pageCount, paginate } from './pagination';
import { filterPosts, sortByDateDesc } from './search';
import type { PostMeta } from './types';

export interface ListView<T> {
  /** latest featured post; only on the unfiltered first page */
  hero: T | undefined;
  items: T[];
  /** requested page, clamped to 1..totalPages */
  page: number;
  totalPages: number;
}

/**
 * What the blog list shows. When unfiltered, the latest featured post is the
 * hero and is left out of the grid. Posts arrive newest first.
 */
export function listView<T extends PostMeta>(posts: T[], query: string, tag: string, page: number, perPage: number): ListView<T> {
  const unfiltered = !query && !tag;
  const featured = posts.find((post) => post.isFeatured);
  const filtered = filterPosts(posts, query, tag).filter((post) => !(unfiltered && post === featured));
  const totalPages = pageCount(filtered.length, perPage);
  const current = Math.min(Math.max(page, 1), totalPages);
  return { hero: unfiltered && current === 1 ? featured : undefined, items: paginate(filtered, current, perPage), page: current, totalPages };
}

/** Up to `limit` other posts of the same language, newest first. */
export function relatedPosts<T extends Pick<PostMeta, 'slugOriginal' | 'date'>>(posts: T[], slug: string, limit = 4): T[] {
  return sortByDateDesc(posts)
    .filter((post) => post.slugOriginal !== slug)
    .slice(0, limit);
}

/** Where a post sits in its series (parts sorted by part), with its neighbours. */
export function seriesNeighbours<T extends Pick<PostMeta, 'slugOriginal'>>(parts: T[], slug: string) {
  const index = parts.findIndex((part) => part.slugOriginal === slug);
  return { index, prev: index > 0 ? parts[index - 1] : undefined, next: index >= 0 ? parts[index + 1] : undefined };
}
