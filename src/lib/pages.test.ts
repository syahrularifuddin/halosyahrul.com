import { describe, expect, it } from 'vitest';

import { shareLinks } from './pages';
import { localizeHref } from './server/markdown';

describe('shareLinks', () => {
  it('encodes the URL, title and description', () => {
    const links = shareLinks('https://halosyahrul.com/now', 'Now & then', 'A "quote"?');
    expect(links.map((l) => l.name)).toEqual(['Facebook', 'LinkedIn', 'Twitter', 'Tumblr', 'WhatsApp', 'Telegram']);
    expect(links[1]!.href).toBe('https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fhalosyahrul.com%2Fnow');
    expect(links[3]!.href).toContain('&title=Now%20%26%20then&caption=A%20%22quote%22%3F');
    for (const { href } of links) expect(href).not.toContain('https://halosyahrul.com/now');
  });
});

describe('localizeHref', () => {
  it('prefixes site sections for id and leaves the rest alone', () => {
    expect(localizeHref('/blog', 'id')).toBe('/id/blog');
    expect(localizeHref('/now#x', 'id')).toBe('/id/now#x');
    expect(localizeHref('/', 'id')).toBe('/id');
    expect(localizeHref('/resume', 'id')).toBe('/resume');
    expect(localizeHref('/media/a.png', 'id')).toBe('/media/a.png');
    expect(localizeHref('//cdn.example', 'id')).toBe('//cdn.example');
  });

  it('does not prefix twice', () => {
    expect(localizeHref('/id/blog?q=a', 'id')).toBe('/id/blog?q=a');
  });
});
