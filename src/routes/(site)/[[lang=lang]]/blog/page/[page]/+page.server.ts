import { error } from '@sveltejs/kit';

import { pageCount } from '#lib/blog/pagination.ts';
import { isLang, type Lang, LOCALES } from '#lib/i18n.ts';
import { getPosts } from '#lib/server/content.ts';
import { BLOG_PAGINATION_LIMIT } from '#lib/site.ts';

export async function entries() {
  const out: { lang?: Lang; page: string }[] = [];
  for (const lang of LOCALES) {
    const count = pageCount((await getPosts(lang)).length, BLOG_PAGINATION_LIMIT);
    for (let n = 1; n <= count; n++) {
      out.push({ lang, page: String(n) });
      if (lang === 'en') out.push({ page: String(n) });
    }
  }
  return out;
}

export async function load({ params }) {
  const lang = isLang(params.lang) ? params.lang : 'en';
  const page = Number(params.page);
  const count = pageCount((await getPosts(lang)).length, BLOG_PAGINATION_LIMIT);
  if (!Number.isInteger(page) || page < 1 || page > count) error(404);
  return { page };
}
