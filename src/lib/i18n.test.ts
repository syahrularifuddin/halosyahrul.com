import { describe, expect, it } from 'vitest';

import { isLang, langFromPath, localizePath, pickLocale, stripLang } from './i18n';

describe('i18n paths', () => {
  it('reads the language from the first segment', () => {
    expect(langFromPath('/')).toBe('en');
    expect(langFromPath('/id')).toBe('id');
    expect(langFromPath('/id/blog/halo-dunia')).toBe('id');
    expect(langFromPath('/en/about')).toBe('en');
    expect(langFromPath('/blog/idiom')).toBe('en');
  });

  it('strips only a leading locale segment', () => {
    expect(stripLang('/id')).toBe('/');
    expect(stripLang('/en/blog')).toBe('/blog');
    expect(stripLang('/blog/id')).toBe('/blog/id');
    expect(stripLang('/')).toBe('/');
  });

  it('localizes: bare for en, prefixed for id', () => {
    expect(localizePath('/en/about', 'en')).toBe('/about');
    expect(localizePath('/about', 'id')).toBe('/id/about');
    expect(localizePath('/id/now', 'en')).toBe('/now');
    expect(localizePath('/', 'id')).toBe('/id');
    expect(localizePath('/id', 'en')).toBe('/');
  });

  it('validates locales and picks strings', () => {
    expect(isLang('id')).toBe(true);
    expect(isLang('fr')).toBe(false);
    expect(isLang(undefined)).toBe(false);
    expect(pickLocale({ a: { en: 'A', id: 'B' } }, 'id')).toEqual({ a: 'B' });
  });
});
