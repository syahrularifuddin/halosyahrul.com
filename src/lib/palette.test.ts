import { describe, expect, it } from 'vitest';

import { pickLocale } from './i18n';
import { PALETTE_LOCALES, type PaletteInput, paletteItems } from './palette';

const index = {
  en: Array.from({ length: 10 }, (_, i) => ({ title: `Post ${i}`, description: 'about svelte', slug: `post-${i}`, date: '2026-11-23' })),
  id: [{ title: 'Halo, Dunia', description: 'Tulisan pertama', slug: 'halo-dunia', date: '2026-11-23' }]
};

const run = (over: Partial<PaletteInput>) => {
  const input: PaletteInput = { query: '', lang: 'en', pathname: '/about', postSlugs: null, dark: false, index, ...over };
  return paletteItems(input, pickLocale(PALETTE_LOCALES, input.lang));
};

describe('paletteItems', () => {
  it('lists pages then actions, localized, without posts while the query is empty', () => {
    const items = run({ lang: 'id', pathname: '/id/about' });
    expect(items.map((i) => i.id)).toEqual(['page:/', 'page:/portfolio', 'page:/blog', 'page:/now', 'page:/about', 'page:/resume', 'action:theme', 'action:language']);
    expect(items.find((i) => i.id === 'page:/blog')?.href).toBe('/id/blog');
    expect(items.find((i) => i.id === 'page:/resume')?.href).toBe('/resume');
    expect(items.find((i) => i.id === 'action:language')).toMatchObject({ label: 'Read in English', hint: 'EN', href: '/about' });
    expect(items.find((i) => i.id === 'action:theme')).toMatchObject({ label: 'Ganti ke tema gelap', icon: 'moon' });
  });

  it('switches the theme label when dark', () => {
    expect(run({ dark: true }).find((i) => i.id === 'action:theme')).toMatchObject({ label: 'Switch to light theme', icon: 'sun' });
  });

  it('targets the other slug on a post and hides the switch when there is none', () => {
    expect(run({ postSlugs: { en: 'hello-world', id: 'halo-dunia' } }).find((i) => i.id === 'action:language')?.href).toBe('/id/blog/halo-dunia');
    expect(run({ postSlugs: { en: 'hello-world' } }).some((i) => i.id === 'action:language')).toBe(false);
  });

  it('filters pages and actions by label and adds up to 8 posts of the current language', () => {
    const items = run({ query: ' SVELTE ' });
    expect(items).toHaveLength(8);
    expect(items.every((i) => i.group === 'posts')).toBe(true);
    expect(items[0]).toMatchObject({ label: 'Post 0', hint: '2026-11-23', href: '/blog/post-0' });

    const mixed = run({ query: 'bl', lang: 'id', pathname: '/id' });
    expect(mixed.map((i) => i.id)).toEqual(['page:/blog']);
    expect(run({ query: 'dunia', lang: 'id' }).map((i) => i.href)).toEqual(['/id/blog/halo-dunia']);
  });

  it('works before the index has loaded', () => {
    expect(run({ query: 'post', index: null })).toEqual([]);
  });
});
