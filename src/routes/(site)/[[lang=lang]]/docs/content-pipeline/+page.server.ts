import fs from 'node:fs/promises';

import { pageCount } from '#lib/blog/pagination.ts';
import { excerpt } from '#lib/docs/excerpt.ts';
import { isLang, langEntries } from '#lib/i18n.ts';
import { getPosts } from '#lib/server/content.ts';
import { BLOG_PAGINATION_LIMIT } from '#lib/site.ts';

export const entries = langEntries;

const read = (file: string) => fs.readFile(file, 'utf8').catch(() => '');

/** A snippet copied out of the repo at build time; null when the code moved. */
async function snippet(file: string, marker: string) {
  const code = excerpt(await read(file), marker);
  return code === null ? null : { file, code };
}

export async function load({ params }) {
  const lang = isLang(params.lang) ? params.lang : 'en';
  const posts = await getPosts(lang);

  const postDir = `src/contents/posts/${lang}`;
  const firstPost = (await fs.readdir(postDir).catch(() => [] as string[])).find((f) => /\.mdx?$/.test(f));
  const frontMatter = firstPost ? /^---\n[\s\S]*?\n---/.exec(await read(`${postDir}/${firstPost}`))?.[0] : undefined;

  const markdown = await read('src/lib/server/markdown.ts');

  return {
    lang,
    date: new Date().toISOString(),
    postCount: posts.length,
    perPage: BLOG_PAGINATION_LIMIT,
    pages: pageCount(posts.length, BLOG_PAGINATION_LIMIT),
    frontMatter: frontMatter ? { file: `${postDir}/${firstPost}`, code: frontMatter } : null,
    plugins: [...markdown.matchAll(/\.use\((\w+)/g)].map((m) => m[1]!),
    snippets: {
      slug: await snippet('src/lib/server/content.ts', 'slugOriginal:'),
      pagination: await snippet('src/routes/(site)/[[lang=lang]]/blog/page/[page]/+page.server.ts', 'export async function entries'),
      series: await snippet('src/lib/server/content.ts', 'export async function getSeriesParts'),
      toc: await snippet('src/lib/blog/toc.ts', 'export function getTableOfContents')
    }
  };
}
