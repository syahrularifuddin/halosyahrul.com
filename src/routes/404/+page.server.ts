import { type Lang, LOCALES } from '#lib/i18n.ts';
import { getPosts } from '#lib/server/content.ts';

/** Latest 3 posts of every language: the page can't know the language until it runs in the browser. */
export async function load() {
  const posts = {} as Record<Lang, { title: string; slug: string; date: string; readTime: string }[]>;
  for (const lang of LOCALES) {
    posts[lang] = (await getPosts(lang)).slice(0, 3).map(({ title, slugOriginal, date, readTime }) => ({ title, slug: slugOriginal, date, readTime: readTime.text }));
  }
  return { posts };
}
