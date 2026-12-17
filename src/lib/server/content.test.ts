import { describe, expect, it } from 'vitest';

import { fileSlugOf, getAllPostParams, getPageContent, getPost, getPosts, pickPostSources } from './content';
import { renderMarkdown, stripJsxComments } from './markdown';

describe('markdown', () => {
  it('strips MDX comments', () => {
    expect(stripJsxComments('a {/* TODO:\n x */} b')).toBe('a  b');
  });

  it('renders gfm, heading ids, external links, code titles, math', async () => {
    const html = await renderMarkdown(
      ['## Hello World', '[ext](https://x.dev) [int](/blog)', '| a |\n|---|\n| 1 |', '```js:file.js', 'const a = 1;', '```', '$x^2$'].join('\n\n')
    );
    expect(html).toContain('<h2 id="hello-world">');
    expect(html).toContain('class="hash-anchor"');
    expect(html).toMatch(/<a href="https:\/\/x.dev" target="_blank" rel="noopener noreferrer" class="external">/);
    expect(html).toContain('<a href="/blog">int</a>');
    expect(html).toContain('<div class="table-wrap"><table>');
    expect(html.match(/table-wrap/g)).toHaveLength(1);
    expect(html).toContain('rehype-code-title');
    expect(html).toContain('class="code-block"');
    expect(html).toContain('katex');
  });

  it('wraps lone images in a captioned figure, leaves inline ones alone', async () => {
    const html = await renderMarkdown('![A cat](/media/cat.png)\n\nText ![x](/x.png) here.');
    expect(html).toContain('<figure class="content-image"><div class="frame"><img src="/media/cat.png" alt="A cat" loading="lazy" decoding="async"></div><figcaption>[Image] A cat</figcaption></figure>');
    expect(html).toContain('<p>Text <img src="/x.png"');
  });

  it('localizes internal page links in id content only', async () => {
    const md = '[a](/blog#top) [b](/en/now) [c](/media/x.png) [d](//cdn.x/y) [e](#h)';
    const id = await renderMarkdown(md, 'id');
    expect(id).toContain('href="/id/blog#top"');
    expect(id).toContain('href="/en/now"');
    expect(id).toContain('href="/media/x.png"');
    expect(id).toContain('href="#h"');
    expect(await renderMarkdown(md, 'en')).toContain('href="/blog#top"');
  });
});

describe('content', () => {
  it('reads posts with slugs per language', async () => {
    // look posts up by slug: new posts land in the same folders
    const hello = (await getPosts('en')).find((m) => m.slugOriginal === 'hello-world');
    expect(hello?.date).toBe('2026-11-23');
    expect(hello?.readTime.text).toMatch(/min read$/);
    expect((await getPosts('id')).some((m) => m.slugOriginal === 'halo-dunia')).toBe(true);
    const params = await getAllPostParams();
    expect(params).toEqual(
      expect.arrayContaining([
        { lang: 'en', slug: 'hello-world' },
        { lang: 'id', slug: 'halo-dunia' }
      ])
    );
    expect(params).not.toContainEqual({ lang: 'id', slug: 'hello-world' });
    expect(new Set(params.map((p) => `${p.lang}/${p.slug}`)).size).toBe(params.length);
    expect(params).toHaveLength((await getPosts('en')).length + (await getPosts('id')).length);
  });

  it('renders a post without the MDX comment', async () => {
    const post = await getPost('en', 'hello-world');
    expect(post?.html).toContain('Hello, and welcome');
    expect(post?.html).not.toContain('TODO');
    expect(await getPost('en', 'missing')).toBeNull();
  });

  it('reads page content', async () => {
    const now = await getPageContent('now', 'en');
    expect(typeof now.meta.currently).toBe('string');
  });
});

describe('pickPostSources', () => {
  it('uses {slug}.generated.mdx only when no hand-written file exists', () => {
    expect(pickPostSources(['a.md', 'a.generated.mdx', 'b.generated.mdx', 'c.mdx', 'notes.txt'])).toEqual(['a.md', 'b.generated.mdx', 'c.mdx']);
    expect(fileSlugOf('b.generated.mdx')).toBe('b');
  });
});
