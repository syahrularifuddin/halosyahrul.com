export const LOCALES = ['en', 'id'] as const;
export type Lang = (typeof LOCALES)[number];
export const DEFAULT_LANG: Lang = 'en';

/** `<html lang>` and `og:locale` values, from the old `en_US` / `id_ID` enum. */
export const HTML_LANG: Record<Lang, string> = { en: 'en-us', id: 'id-id' };
export const OG_LOCALE: Record<Lang, string> = { en: 'en_US', id: 'id_ID' };
export const LANGUAGE_LABEL: Record<Lang, string> = { en: 'English', id: 'Bahasa Indonesia' };
export const LANGUAGE_FLAG: Record<Lang, string> = { en: '🇺🇸', id: '🇮🇩' };

export function isLang(value: string | null | undefined): value is Lang {
  return LOCALES.includes(value as Lang);
}

/** First path segment when it is a locale, otherwise the default. */
export function langFromPath(pathname: string): Lang {
  const first = pathname.split('/').filter(Boolean)[0];
  return isLang(first) ? first : DEFAULT_LANG;
}

/** Path without a leading locale segment; always starts with `/`. */
export function stripLang(pathname: string): string {
  const segments = pathname.split('/').filter(Boolean);
  if (isLang(segments[0])) segments.shift();
  return '/' + segments.join('/');
}

/** Bare path for the default language, `/{lang}{path}` for the others. */
export function localizePath(pathname: string, lang: Lang): string {
  const clean = stripLang(pathname);
  if (lang === DEFAULT_LANG) return clean;
  return clean === '/' ? `/${lang}` : `/${lang}${clean}`;
}

/** Pick one language out of a `{ key: { en, id } }` string table. */
export function pickLocale<K extends string>(table: Record<K, Record<Lang, string>>, lang: Lang): Record<K, string> {
  const out = {} as Record<K, string>;
  for (const key of Object.keys(table) as K[]) out[key] = table[key][lang];
  return out;
}

/** `entries` for routes under `[[lang=lang]]`: the bare route is found by the crawler. */
export function langEntries() {
  return LOCALES.map((lang) => ({ lang }));
}
