import { describe, expect, it } from 'vitest';

import { dateTile, formatLongDate, shortMinutes } from './format';
import { pageCount, pageWindow, paginate } from './pagination';
import { filterPosts, matchesPostQuery, matchesTag, sortByDateDesc, uniqueTags } from './search';
import { getTableOfContents } from './toc';
import type { PostMeta } from './types';

const post = (over: Partial<PostMeta>): PostMeta => ({
  title: 'Hello, World',
  slug: { en: 'hello-world' },
  slugOriginal: 'hello-world',
  date: '2026-11-23',
  description: 'The first post.',
  keywords: '',
  tags: ['life'],
  readTime: { text: '1 min read', minutes: 0.2, words: 40 },
  isFeatured: false,
  ...over
});

describe('search', () => {
  it('matches title or description, trimmed and case-insensitive', () => {
    expect(matchesPostQuery(post({}), '  HELLO ')).toBe(true);
    expect(matchesPostQuery(post({}), 'first')).toBe(true);
    expect(matchesPostQuery(post({}), 'life')).toBe(false); // tags are not searched
    expect(matchesPostQuery(post({}), '   ')).toBe(true);
  });

  it('matches tags exactly and featured by membership', () => {
    expect(matchesTag(post({}), 'life')).toBe(true);
    expect(matchesTag(post({}), 'Life')).toBe(false);
    expect(matchesTag(post({ tags: ['featured'] }), 'featured')).toBe(false);
    expect(matchesTag(post({ isFeatured: true }), 'featured')).toBe(true);
    expect(matchesTag(post({}), '')).toBe(true);
  });

  it('combines query AND tag', () => {
    const posts = [post({}), post({ title: 'Other', tags: ['code'] })];
    expect(filterPosts(posts, 'other', 'life')).toHaveLength(0);
    expect(filterPosts(posts, 'other', 'code')).toHaveLength(1);
  });

  it('lists unique tags without featured, sorted', () => {
    expect(uniqueTags([post({ tags: ['b', 'Featured', 'a'] }), post({ tags: ['a'] })])).toEqual(['a', 'b']);
  });

  it('sorts newest first', () => {
    const sorted = sortByDateDesc([post({ date: '2025-01-01' }), post({ date: '2026-01-01' })]);
    expect(sorted[0]!.date).toBe('2026-01-01');
  });
});

describe('pagination', () => {
  it('counts pages with a minimum of one', () => {
    expect(pageCount(0, 10)).toBe(1);
    expect(pageCount(10, 10)).toBe(1);
    expect(pageCount(11, 10)).toBe(2);
  });

  it('builds a window of five, centred and clamped', () => {
    expect(pageWindow(1, 3)).toEqual([1, 2, 3]);
    expect(pageWindow(2, 12)).toEqual([1, 2, 3, 4, 5]);
    expect(pageWindow(5, 12)).toEqual([3, 4, 5, 6, 7]);
    expect(pageWindow(12, 12)).toEqual([8, 9, 10, 11, 12]);
    expect(pageWindow(99, 12)).toEqual([8, 9, 10, 11, 12]);
  });

  it('slices a page', () => {
    expect(paginate([1, 2, 3, 4, 5], 2, 2)).toEqual([3, 4]);
  });
});

describe('toc', () => {
  it('keeps h2/h3 outside fences, slugs every heading in order', () => {
    const md = ['# Title', '## Intro', '```', '## not a heading', '```', '### Deep `code` [link](x)', '## Intro', '#### four'].join('\n');
    expect(getTableOfContents(md)).toEqual([
      { id: 'intro', text: 'Intro', depth: 2 },
      { id: 'deep-code-link', text: 'Deep code link', depth: 3 },
      { id: 'intro-1', text: 'Intro', depth: 2 }
    ]);
  });
});

describe('format', () => {
  it('formats dates in UTC with English months', () => {
    expect(formatLongDate('2026-11-03')).toBe('Nov 03, 2026');
    expect(dateTile('2026-11-23')).toEqual({ day: '23', monthYear: 'Nov 26' });
    expect(shortMinutes(0.2)).toBe(1);
    expect(shortMinutes(2.1)).toBe(3);
  });
});
