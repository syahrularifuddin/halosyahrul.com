import { DEFAULT_LANG, isLang } from '#lib/i18n.ts';
import { localizeLinks } from '#lib/pages.ts';
import { getPageContent } from '#lib/server/content.ts';

export async function load({ params }) {
  const lang = isLang(params.lang) ? params.lang : DEFAULT_LANG;
  const { meta, html } = await getPageContent('about', lang);
  return { lang, meta, html: localizeLinks(html, lang) };
}
