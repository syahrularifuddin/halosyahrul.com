import GithubSlugger from 'github-slugger';

import type { TocItem } from './types';

/** Strip inline markdown so the text matches what rehype-slug sees in the rendered heading. */
function toPlainText(raw: string): string {
  return raw
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/[`*_~]/g, '')
    .trim();
}

/**
 * Table of contents from the h2 and h3 headings of a markdown body.
 * Ids are slugged over every heading in order, as rehype-slug does.
 */
export function getTableOfContents(source: string): TocItem[] {
  const slugger = new GithubSlugger();
  const items: TocItem[] = [];
  let inFence = false;
  for (const line of source.split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const match = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!match) continue;
    const depth = match[1]!.length;
    const id = slugger.slug(toPlainText(match[2]!));
    if (depth === 2 || depth === 3) items.push({ id, text: toPlainText(match[2]!), depth });
  }
  return items;
}
