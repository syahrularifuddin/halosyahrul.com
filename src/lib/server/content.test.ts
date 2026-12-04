import { describe, expect, it } from 'vitest';

import { getAllPostParams, getPageContent, getPost, getPosts } from './content';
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
    expect(html).toContain('<table>');
    expect(html).toContain('rehype-code-title');
    expect(html).toContain('class="code-block"');
    expect(html).toContain('katex');
  });
});

describe('content', () => {
  it('reads posts with slugs per language', async () => {
    const en = await getPosts('en');
    expect(en[0]!.slugOriginal).toBe('hello-world');
    expect(en[0]!.date).toBe('2026-11-23');
    expect(en[0]!.readTime.text).toMatch(/min read$/);
    const id = await getPosts('id');
    expect(id[0]!.slugOriginal).toBe('halo-dunia');
    expect(await getAllPostParams()).toEqual([
      { lang: 'en', slug: 'hello-world' },
      { lang: 'id', slug: 'halo-dunia' }
    ]);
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
