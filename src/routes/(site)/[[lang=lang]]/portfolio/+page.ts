import { DEFAULT_LANG, isLang, langEntries } from '#lib/i18n.ts';

export const entries = langEntries;

export const load = ({ params }) => ({ lang: isLang(params.lang) ? params.lang : DEFAULT_LANG });
