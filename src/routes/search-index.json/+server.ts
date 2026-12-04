import { json } from '@sveltejs/kit';

import type { SearchIndex } from '#lib/blog/search-index.ts';
import { LOCALES } from '#lib/i18n.ts';
import { getPosts } from '#lib/server/content.ts';

export const prerender = true;

/** Titles and descriptions of both languages, newest first. */
export async function GET() {
  const index = {} as SearchIndex;
  for (const lang of LOCALES) {
    index[lang] = (await getPosts(lang)).map(({ title, description, slugOriginal, date }) => ({ title, description, slug: slugOriginal, date }));
  }
  return json(index);
}
