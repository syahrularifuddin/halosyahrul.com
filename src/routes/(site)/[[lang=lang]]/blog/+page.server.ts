import { isLang, langEntries } from '#lib/i18n.ts';
import { getPosts } from '#lib/server/content.ts';

export const entries = langEntries;

export async function load({ params }) {
  const lang = isLang(params.lang) ? params.lang : 'en';
  return { lang, posts: await getPosts(lang) };
}
