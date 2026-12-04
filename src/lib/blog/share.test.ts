import { describe, expect, it } from 'vitest';

import { hashtags, postSlugFromPath, SHARE_IMAGE_FORMATS, shareImage, shareUrl, socialShareLinks } from './share';

describe('share', () => {
  it('builds the absolute URL and detects post paths', () => {
    expect(shareUrl('en/blog/hello-world')).toBe('https://halosyahrul.com/en/blog/hello-world');
    expect(postSlugFromPath('id/blog/halo-dunia')).toBe('halo-dunia');
    expect(postSlugFromPath('about')).toBeUndefined();
    expect(postSlugFromPath('en/blog/a/b')).toBeUndefined();
  });

  it('encodes every parameter and lists tags as hashtags', () => {
    expect(hashtags(['web dev', 'life'])).toBe('#web_dev #life');
    const url = 'https://halosyahrul.com/en/blog/a&b';
    const links = socialShareLinks({ url, title: 'T & U', description: 'Say "hi"', tags: ['web dev', 'life'] });
    expect(links.map((l) => l.id)).toEqual(['facebook', 'linkedin', 'twitter', 'tumblr', 'whatsapp', 'telegram']);
    const byId = Object.fromEntries(links.map((l) => [l.id, new URL(l.href)]));
    expect(byId.facebook!.searchParams.get('u')).toBe(url);
    expect(byId.facebook!.searchParams.get('quote')).toBe('"Say "hi""\n\n#web_dev #life');
    expect(byId.linkedin!.searchParams.get('url')).toBe(url);
    expect(byId.twitter!.searchParams.get('text')).toBe(`"Say "hi"" ${url}\n\n#web_dev #life`);
    expect(byId.tumblr!.searchParams.get('title')).toBe('T & U');
    expect(byId.tumblr!.searchParams.get('canonicalUrl')).toBe(url);
    expect(byId.whatsapp!.searchParams.get('text')).toBe(`"Say "hi""\n\n${url}`);
    expect(byId.telegram!.searchParams.get('url')).toBe(url);
    for (const link of links) expect(link.href).not.toContain('a&b');
  });

  it('names share image files per format', () => {
    expect(shareImage('en/blog/x', 'x', SHARE_IMAGE_FORMATS[0])).toEqual({ src: '/en/blog/x/share/9x16.jpg', fileName: 'x-9x16.jpg' });
    expect(shareImage('id/blog/y', 'y', SHARE_IMAGE_FORMATS[3])).toEqual({ src: '/id/blog/y/og.png', fileName: 'y-1.91x1.png' });
  });
});
