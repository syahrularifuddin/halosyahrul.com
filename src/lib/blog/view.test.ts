import { describe, expect, it } from 'vitest';

import type { PostMeta } from './types';
import { listView, relatedPosts, seriesNeighbours } from './view';

const post = (n: number, over: Partial<PostMeta> = {}): PostMeta => ({
  title: `Post ${n}`,
  slug: { en: `p${n}` },
  slugOriginal: `p${n}`,
  date: `2026-01-${String(30 - n).padStart(2, '0')}`,
  description: '',
  keywords: '',
  tags: n % 2 ? ['odd'] : ['even'],
  readTime: { text: '1 min read', minutes: 1, words: 200 },
  isFeatured: false,
  ...over
});

/** 25 posts, newest first */
const posts = Array.from({ length: 25 }, (_, i) => post(i + 1));

describe('listView', () => {
  it('keeps the requested page (page N stays page N)', () => {
    const view = listView(posts, '', '', 3, 10);
    expect(view.page).toBe(3);
    expect(view.totalPages).toBe(3);
    expect(view.items.map((p) => p.slugOriginal)).toEqual(['p21', 'p22', 'p23', 'p24', 'p25']);
  });

  it('clamps out-of-range pages', () => {
    expect(listView(posts, '', '', 99, 10).page).toBe(3);
    expect(listView(posts, 'Post 7', '', 3, 10).page).toBe(1);
  });

  it('shows the latest featured post as the hero only unfiltered on page 1, out of the grid', () => {
    const withFeatured = posts.map((p, i) => (i === 4 || i === 8 ? { ...p, isFeatured: true } : p));
    const first = listView(withFeatured, '', '', 1, 10);
    expect(first.hero?.slugOriginal).toBe('p5');
    expect(first.items.some((p) => p.slugOriginal === 'p5')).toBe(false);
    expect(listView(withFeatured, '', '', 2, 10).hero).toBeUndefined();
    const filtered = listView(withFeatured, '', 'odd', 1, 10);
    expect(filtered.hero).toBeUndefined();
    expect(filtered.items.some((p) => p.slugOriginal === 'p5')).toBe(true);
  });

  it('filters by query AND tag', () => {
    const view = listView(posts, 'post 1', 'even', 1, 10);
    expect(view.items.map((p) => p.slugOriginal)).toEqual(['p10', 'p12', 'p14', 'p16', 'p18']);
  });
});

describe('relatedPosts', () => {
  it('returns up to 4 other posts, newest first', () => {
    const shuffled = [posts[5]!, posts[0]!, posts[3]!, posts[1]!, posts[2]!];
    expect(relatedPosts(shuffled, 'p2').map((p) => p.slugOriginal)).toEqual(['p1', 'p3', 'p4', 'p6']);
    expect(relatedPosts([posts[0]!], 'p1')).toEqual([]);
  });
});

describe('seriesNeighbours', () => {
  it('finds previous and next parts', () => {
    const parts = posts.slice(0, 3);
    expect(seriesNeighbours(parts, 'p2')).toEqual({ index: 1, prev: parts[0], next: parts[2] });
    expect(seriesNeighbours(parts, 'p1').prev).toBeUndefined();
    expect(seriesNeighbours(parts, 'p3').next).toBeUndefined();
    expect(seriesNeighbours(parts, 'nope')).toEqual({ index: -1, prev: undefined, next: undefined });
  });
});
