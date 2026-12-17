import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import rehypeCodeTitles from 'rehype-code-titles';
import rehypeKatex from 'rehype-katex';
import rehypePrism from 'rehype-prism-plus';
import rehypeSlug from 'rehype-slug';
import rehypeStringify from 'rehype-stringify';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import type { Element, Root } from 'hast';
import { visit } from 'unist-util-visit';

import { DEFAULT_LANG, isLang, type Lang, localizePath } from '#lib/i18n.ts';
import { isActive, SECTIONS } from '#lib/nav.ts';

/** MDX-era `{/* … *\/}` comments: rendered as nothing, also kept out of feeds. */
export function stripJsxComments(source: string): string {
  return source.replace(/\{\/\*[\s\S]*?\*\/\}/g, '');
}

/**
 * Root-relative links to site sections (`/blog#x`) get the language prefix.
 * Paths with no per-language version (`/resume`, `/media/…`, files) stay as they are.
 */
export function localizeHref(href: string, lang: Lang): string {
  const [, path = '', rest = ''] = /^(\/[^?#]*)(.*)$/.exec(href) ?? [];
  const segments = path.split('/').filter(Boolean);
  if (!path || href.startsWith('//') || isLang(segments[0])) return href;
  if (!SECTIONS.some((section) => isActive(section.href, path))) return href;
  return localizePath(path, lang) + rest;
}

const isWhitespace = (node: Element['children'][number]) => node.type === 'text' && !node.value.trim();

/**
 * Links: external (`http…` or `//`) open in a new tab with noopener noreferrer
 * and get the `external` class (the icon is drawn in CSS); internal page links
 * get the post's language prefix. A paragraph holding only an image becomes a
 * `figure.content-image` with a `[Image] {alt}` caption. Images: lazy and async.
 * Code blocks: wrapped so the copy button can sit on top. Tables: wrapped to scroll sideways.
 */
function rehypeSiteElements(options: { lang?: Lang } = {}) {
  const lang = options.lang ?? DEFAULT_LANG;
  return (tree: Root) => {
    visit(tree, 'element', (node: Element, index, parent) => {
      if (node.tagName === 'a') {
        const href = String(node.properties.href ?? '');
        if (/^(https?:)?\/\//.test(href)) {
          node.properties.target = '_blank';
          node.properties.rel = ['noopener', 'noreferrer'];
          node.properties.className = [...((node.properties.className as string[]) ?? []), 'external'];
        } else if (lang !== DEFAULT_LANG) {
          node.properties.href = localizeHref(href, lang);
        }
      }
      if (node.tagName === 'p' && parent && typeof index === 'number') {
        const content = node.children.filter((child) => !isWhitespace(child));
        const img = content[0];
        if (content.length === 1 && img?.type === 'element' && img.tagName === 'img') {
          const alt = String(img.properties.alt ?? '');
          parent.children[index] = {
            type: 'element',
            tagName: 'figure',
            properties: { className: ['content-image'] },
            children: [
              { type: 'element', tagName: 'div', properties: { className: ['frame'] }, children: [img] },
              ...(alt ? [{ type: 'element' as const, tagName: 'figcaption', properties: {}, children: [{ type: 'text' as const, value: `[Image] ${alt}` }] }] : [])
            ]
          };
        }
      }
      if (node.tagName === 'img') {
        node.properties.loading = 'lazy';
        node.properties.decoding = 'async';
      }
      if (node.tagName === 'pre' && parent && typeof index === 'number' && !(parent.type === 'element' && (parent as Element).properties.className?.toString().includes('code-block'))) {
        parent.children[index] = {
          type: 'element',
          tagName: 'div',
          properties: { className: ['code-block'] },
          children: [node]
        };
      }
      // tables scroll sideways inside a wrapper, so the table itself can stretch to the column width
      if (node.tagName === 'table' && parent && typeof index === 'number' && !(parent.type === 'element' && (parent as Element).properties.className?.toString().includes('table-wrap'))) {
        parent.children[index] = { type: 'element', tagName: 'div', properties: { className: ['table-wrap'] }, children: [node] };
      }
    });
  };
}

/** Markdown body (no front-matter) to HTML, at build time only. Internal links follow `lang`. */
export async function renderMarkdown(source: string, lang: Lang = DEFAULT_LANG): Promise<string> {
  const processor = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkMath)
    .use(remarkRehype)
    .use(rehypeSlug)
    .use(rehypeCodeTitles)
    .use(rehypePrism, { ignoreMissing: true })
    .use(rehypeKatex)
    .use(rehypeAutolinkHeadings, { properties: { className: ['hash-anchor'], ariaHidden: 'true', tabIndex: -1 } } as Parameters<typeof rehypeAutolinkHeadings>[0])
    .use(rehypeSiteElements, { lang })
    .use(rehypeStringify);
  return String(await processor.process(stripJsxComments(source)));
}
