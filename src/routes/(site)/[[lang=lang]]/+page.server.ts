import { WORKED_WITH } from '#lib/data/companies.ts';
import { FAQ, HOME, PRIVACY_POINTS } from '#lib/data/locales.ts';
import { homeOrder, PROJECTS } from '#lib/data/projects.ts';
import { DEFAULT_LANG, isLang, pickLocale } from '#lib/i18n.ts';
import { getPageContent, getPosts } from '#lib/server/content.ts';

const POSTS_ON_HOME = 4;

/** Copy and data are picked per language here, so the client bundle carries neither table. */
export async function load({ params }) {
  const lang = isLang(params.lang) ? params.lang : DEFAULT_LANG;
  const [home, now, posts] = await Promise.all([getPageContent('home', lang), getPageContent('now', lang), getPosts(lang)]);
  return {
    lang,
    meta: { description: home.meta.description, keywords: home.meta.keywords, date: home.meta.date },
    currently: now.meta.currently,
    posts: posts.slice(0, POSTS_ON_HOME),
    t: pickLocale(HOME, lang),
    faq: FAQ[lang],
    privacy: PRIVACY_POINTS[lang],
    projects: homeOrder(PROJECTS),
    companies: WORKED_WITH
  };
}
