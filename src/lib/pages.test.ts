import { describe, expect, it } from 'vitest';

import { localizeLinks, shareLinks } from './pages';

describe('localizeLinks', () => {
  const html = '<a href="/blog">b</a> <a href="/now#x">n</a> <a href="/">h</a> <a href="/resume">r</a> <a href="/media/a.png">m</a> <a href="//cdn.example">c</a> <a href="https://x.y/blog">x</a>';

  it('prefixes site sections for id and leaves the rest alone', () => {
    expect(localizeLinks(html, 'id')).toBe(
      '<a href="/id/blog">b</a> <a href="/id/now#x">n</a> <a href="/id">h</a> <a href="/resume">r</a> <a href="/media/a.png">m</a> <a href="//cdn.example">c</a> <a href="https://x.y/blog">x</a>'
    );
  });

  it('changes nothing for en', () => {
    expect(localizeLinks(html, 'en')).toBe(html);
  });

  it('does not prefix twice', () => {
    expect(localizeLinks('<a href="/id/blog?q=a">b</a>', 'id')).toBe('<a href="/id/blog?q=a">b</a>');
  });
});

describe('shareLinks', () => {
  it('encodes the URL, title and description', () => {
    const links = shareLinks('https://halosyahrul.com/now', 'Now & then', 'A "quote"?');
    expect(links.map((l) => l.name)).toEqual(['Facebook', 'LinkedIn', 'Twitter', 'Tumblr', 'WhatsApp', 'Telegram']);
    expect(links[1]!.href).toBe('https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fhalosyahrul.com%2Fnow');
    expect(links[3]!.href).toContain('&title=Now%20%26%20then&caption=A%20%22quote%22%3F');
    for (const { href } of links) expect(href).not.toContain('https://halosyahrul.com/now');
  });
});
