import fs from 'node:fs/promises';

import { cssBlocks, declarations, themeTokens, typeScale } from '#lib/docs/css.ts';
import { isLang, langEntries } from '#lib/i18n.ts';

export const entries = langEntries;

const FONT_FILE = 'src/lib/fonts/dm-sans-latin-wght.woff2';

export async function load({ params }) {
  const base = await fs.readFile('src/lib/styles/base.css', 'utf8');
  const { light } = themeTokens(await fs.readFile('src/lib/styles/tokens.css', 'utf8'));
  const face = declarations(cssBlocks(base).find((b) => b.selector === '@font-face')?.body ?? '');
  const [min = 400, max = min] = (face['font-weight'] ?? '400').split(' ').map(Number);

  return {
    lang: isLang(params.lang) ? params.lang : 'en',
    date: new Date().toISOString(),
    scale: typeScale(base),
    sans: { stack: light['--font-sans'] ?? '', weights: [400, 500, 600, 700].filter((w) => w >= min && w <= max), range: `${min}–${max}` },
    mono: { stack: light['--font-mono'] ?? '' },
    fontKb: Math.round((await fs.stat(FONT_FILE)).size / 1024)
  };
}
