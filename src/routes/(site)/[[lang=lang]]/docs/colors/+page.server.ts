import fs from 'node:fs/promises';

import { contrastGrade, contrastRatio, parseColor, themeTokens } from '#lib/docs/css.ts';
import { isLang, langEntries } from '#lib/i18n.ts';

export const entries = langEntries;

/** Text-on-background pairs the site really uses. A value starting with `#` is a literal, not a token. */
const PAIRS = [
  { label: 'body text on page', fg: '--text', bg: '--surface' },
  { label: 'secondary text on page', fg: '--text-2', bg: '--surface' },
  { label: 'secondary text on grey', fg: '--text-2', bg: '--surface-2' },
  { label: 'link on page', fg: '--primary-text', bg: '--surface' },
  { label: 'button text on primary', fg: '#fff', bg: '--primary' },
  { label: 'eyebrow on page', fg: '--accent-text', bg: '--surface' },
  { label: 'body text on blue surface', fg: '--text', bg: '--surface-blue' },
  { label: 'text on the dark band', fg: '--on-dark', bg: '--surface-dark' },
  { label: 'secondary text on the dark band', fg: '--on-dark-2', bg: '--surface-dark' },
  { label: 'field border (needs 3:1)', fg: '--border-field', bg: '--surface' },
  { label: 'placeholder (decoration only)', fg: '--text-3', bg: '--surface' },
  { label: 'orange accent (decoration only)', fg: '--accent', bg: '--surface' }
];

const round = (n: number | null) => (n === null ? null : Math.round(n * 100) / 100);

export async function load({ params }) {
  const { light, dark } = themeTokens(await fs.readFile('src/lib/styles/tokens.css', 'utf8'));
  const names = Object.keys(light);
  const themes = { light, dark };
  const resolve = (theme: Record<string, string>, value: string) => (value.startsWith('#') ? value : (theme[value] ?? ''));

  return {
    lang: isLang(params.lang) ? params.lang : 'en',
    date: new Date().toISOString(),
    colors: names
      .filter((name) => parseColor(light[name]!))
      .map((name) => ({
        name,
        light: { value: light[name]!, ratio: round(contrastRatio(light[name]!, light['--surface']!)) },
        dark: { value: dark[name]!, ratio: round(contrastRatio(dark[name]!, dark['--surface']!)) }
      })),
    // drawn over each theme's --surface, as on the page
    gradients: names
      .filter((name) => light[name]!.startsWith('linear-gradient'))
      .map((name) => ({ name, light: `${light[name]}, ${light['--surface']}`, dark: `${dark[name]}, ${dark['--surface']}` })),
    pairs: PAIRS.map((pair) => ({
      ...pair,
      themes: (['light', 'dark'] as const).map((theme) => {
        const fg = resolve(themes[theme], pair.fg);
        const bg = resolve(themes[theme], pair.bg);
        const ratio = contrastRatio(fg, bg) ?? 1;
        return { theme, fg, bg, ratio: round(ratio)!, grade: contrastGrade(ratio) };
      })
    }))
  };
}
