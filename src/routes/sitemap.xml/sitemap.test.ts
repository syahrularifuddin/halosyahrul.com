import { describe, expect, it } from 'vitest';

import { GET } from './+server.ts';

describe('sitemap', () => {
  it('lists each canonical URL once, with the content date', async () => {
    const xml = await (await GET()).text();
    const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, loc]) => loc!);
    expect(locs).toContain('https://halosyahrul.com');
    expect(locs).toContain('https://halosyahrul.com/id/blog/halo-dunia');
    expect(locs.filter((loc) => /\.com\/en(\/|$)/.test(loc))).toEqual([]);
    expect(new Set(locs).size).toBe(locs.length);
    expect(xml).toContain('<loc>https://halosyahrul.com/blog/hello-world</loc>\n<lastmod>2026-11-23</lastmod>');
  });
});
