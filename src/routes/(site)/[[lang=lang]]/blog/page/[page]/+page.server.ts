import { error } from '@sveltejs/kit';

import { pageCount } from '#lib/blog/pagination.ts';
import { isLang, type Lang, localizePath, LOCALES } from '#lib/i18n.ts';
import { getPosts } from '#lib/server/content.ts';
import { BLOG_PAGINATION_LIMIT } from '#lib/site.ts';

const countPages = async (lang: Lang) => pageCount((await getPosts(lang)).length, BLOG_PAGINATION_LIMIT);

export async function entries() {
  const out: { lang?: Lang; page: string }[] = [];
  for (const lang of LOCALES) {
    const count = await countPages(lang);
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
  if (!Number.isInteger(page) || page < 1 || page > (await countPages(lang))) error(404);

  // hreflang only for languages that have this page number
  const alternates: Partial<Record<Lang, string>> = {};
  for (const l of LOCALES) if (page <= (await countPages(l))) alternates[l] = localizePath(`/blog/page/${page}`, l);

  return { page, lang, alternates, posts: await getPosts(lang) };
}
