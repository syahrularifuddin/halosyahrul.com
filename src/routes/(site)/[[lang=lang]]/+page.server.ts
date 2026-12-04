import { DEFAULT_LANG, isLang } from '#lib/i18n.ts';
import { getPageContent, getPosts } from '#lib/server/content.ts';

const POSTS_ON_HOME = 4;

export async function load({ params }) {
  const lang = isLang(params.lang) ? params.lang : DEFAULT_LANG;
  const [home, now, posts] = await Promise.all([getPageContent('home', lang), getPageContent('now', lang), getPosts(lang)]);
  return {
    lang,
    meta: { description: home.meta.description, keywords: home.meta.keywords, date: home.meta.date },
    currently: now.meta.currently,
    posts: posts.slice(0, POSTS_ON_HOME)
  };
}
