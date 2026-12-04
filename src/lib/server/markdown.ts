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

/** MDX-era `{/* … *\/}` comments: rendered as nothing, also kept out of feeds. */
export function stripJsxComments(source: string): string {
  return source.replace(/\{\/\*[\s\S]*?\*\/\}/g, '');
}

/**
 * Links: external (`http…` or `//`) open in a new tab with noopener noreferrer
 * and get the `external` class (the icon is drawn in CSS). Images: lazy and async.
 * Code blocks: wrapped so the copy button can sit on top.
 */
function rehypeSiteElements() {
  return (tree: Root) => {
    visit(tree, 'element', (node: Element, index, parent) => {
      if (node.tagName === 'a') {
        const href = String(node.properties.href ?? '');
        if (/^(https?:)?\/\//.test(href)) {
          node.properties.target = '_blank';
          node.properties.rel = ['noopener', 'noreferrer'];
          node.properties.className = [...((node.properties.className as string[]) ?? []), 'external'];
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
    });
  };
}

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
  .use(rehypeSiteElements)
  .use(rehypeStringify);

/** Markdown body (no front-matter) to HTML, at build time only. */
export async function renderMarkdown(source: string): Promise<string> {
  return String(await processor.process(stripJsxComments(source)));
}
