import { isLang, langEntries } from '#lib/i18n.ts';

export const entries = langEntries;

export function load({ params }) {
  return { lang: isLang(params.lang) ? params.lang : 'en', date: new Date().toISOString() };
}
