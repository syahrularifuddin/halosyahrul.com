import type { PostMeta } from './types';

export const FEATURED_TAG = 'featured';

/**
 * Whether a post matches a free-text query on its title or description.
 * Substring only, case-insensitive; an empty query matches everything.
 * Shared by the blog list search and the command palette.
 */
export function matchesPostQuery(post: Pick<PostMeta, 'title' | 'description'>, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return post.title.toLowerCase().includes(q) || post.description.toLowerCase().includes(q);
}

/** Exact, case-sensitive tag match; `featured` matches featured.json membership instead. */
export function matchesTag(post: Pick<PostMeta, 'tags' | 'isFeatured'>, tag: string): boolean {
  if (!tag) return true;
  if (tag === FEATURED_TAG) return post.isFeatured;
  return post.tags.includes(tag);
}

export function filterPosts<T extends PostMeta>(posts: T[], query: string, tag: string): T[] {
  return posts.filter((post) => matchesPostQuery(post, query) && matchesTag(post, tag));
}

/** Every unique tag except `featured` (any case), in default sort order. */
export function uniqueTags(posts: Pick<PostMeta, 'tags'>[]): string[] {
  const tags = new Set<string>();
  for (const post of posts) for (const tag of post.tags) if (tag.toLowerCase() !== FEATURED_TAG) tags.add(tag);
  return [...tags].sort();
}

/** Newest first, by `new Date(date)`. */
export function sortByDateDesc<T extends Pick<PostMeta, 'date'>>(posts: T[]): T[] {
  return [...posts].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}
