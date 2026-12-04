/**
 * Small readers for the site's own stylesheets (tokens.css, base.css) and the
 * WCAG 2 contrast maths the colour docs use. Not a general CSS parser: it only
 * handles flat rules and one level of at-rule nesting, which is all those files use.
 */

export interface CssBlock {
  selector: string;
  body: string;
}

/** Top-level `selector { body }` blocks, comments removed. At-rule bodies are left raw. */
export function cssBlocks(css: string): CssBlock[] {
  const src = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const blocks: CssBlock[] = [];
  let depth = 0;
  let start = 0;
  let open = 0;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (ch === '{') {
      if (depth === 0) open = i;
      depth++;
    } else if (ch === '}') {
      depth--;
      if (depth === 0) {
        blocks.push({ selector: src.slice(start, open).replace(/^[\s\S]*;/, '').trim(), body: src.slice(open + 1, i) });
        start = i + 1;
      }
    }
  }
  return blocks;
}

/** `name: value;` pairs of a rule body. */
export function declarations(body: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const part of body.split(';')) {
    const colon = part.indexOf(':');
    if (colon < 0) continue;
    out[part.slice(0, colon).trim()] = part.slice(colon + 1).trim().replace(/\s+/g, ' ');
  }
  return out;
}

/** Declarations of every block with exactly this selector, later ones winning. */
export function rulesFor(blocks: CssBlock[], selector: string): Record<string, string> {
  return Object.assign({}, ...blocks.filter((b) => b.selector === selector).map((b) => declarations(b.body)));
}

/** Custom properties of both themes: light is `:root`, dark is light plus the `halo-dark` overrides. */
export function themeTokens(css: string): { light: Record<string, string>; dark: Record<string, string> } {
  const blocks = cssBlocks(css);
  const pick = (rules: Record<string, string>) => Object.fromEntries(Object.entries(rules).filter(([k]) => k.startsWith('--')));
  const light = pick(rulesFor(blocks, ':root'));
  return { light, dark: { ...light, ...pick(rulesFor(blocks, ":root[data-theme='halo-dark']")) } };
}

export type Rgba = [number, number, number, number];

/** `#rgb`, `#rrggbb`, `rgb()` and `rgba()` to channels; anything else is null. */
export function parseColor(value: string): Rgba | null {
  const v = value.trim().toLowerCase();
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(v);
  if (hex) {
    const h = hex[1]!.length === 3 ? [...hex[1]!].map((c) => c + c).join('') : hex[1]!;
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1];
  }
  const fn = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+))?\s*\)$/.exec(v);
  if (fn) return [Number(fn[1]), Number(fn[2]), Number(fn[3]), fn[4] === undefined ? 1 : Number(fn[4])];
  return null;
}

/** Paint a translucent colour over an opaque one. */
export function composite(fg: Rgba, bg: Rgba): Rgba {
  const a = fg[3];
  return [fg[0] * a + bg[0] * (1 - a), fg[1] * a + bg[1] * (1 - a), fg[2] * a + bg[2] * (1 - a), 1];
}

function channel(value: number) {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

/** WCAG 2 relative luminance of an opaque colour. */
export function luminance([r, g, b]: Rgba): number {
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/**
 * WCAG 2 contrast ratio (1 to 21) of `fg` drawn on `bg`. A translucent `fg` is
 * composited over `bg` first; a translucent `bg` is composited over white.
 * Null when either value is not a plain colour (a gradient, say).
 */
export function contrastRatio(fg: string, bg: string): number | null {
  const f = parseColor(fg);
  const b = parseColor(bg);
  if (!f || !b) return null;
  const back = composite(b, [255, 255, 255, 1]);
  const [hi, lo] = [luminance(composite(f, back)), luminance(back)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

export type ContrastGrade = 'AAA' | 'AA' | 'AA large' | 'fail';

export function contrastGrade(ratio: number): ContrastGrade {
  if (ratio >= 7) return 'AAA';
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3) return 'AA large';
  return 'fail';
}

export interface TypeStep {
  name: string;
  size: string;
  lineHeight: string;
  weight: string;
  /** size/line-height under 600px, when it changes */
  mobile?: string;
}

/** The `.t-*` classes that set a font size, with their phone step from the `max-width: 599.9px` blocks. */
export function typeScale(css: string): TypeStep[] {
  const blocks = cssBlocks(css);
  const phone = cssBlocks(blocks.filter((b) => b.selector === '@media (max-width: 599.9px)').map((b) => b.body).join('\n'));
  return blocks
    .filter((b) => /^\.t-[\w-]+$/.test(b.selector))
    .map((b) => ({ name: b.selector.slice(1), rules: declarations(b.body), small: rulesFor(phone, b.selector) }))
    .filter(({ rules }) => rules['font-size'])
    .map(({ name, rules, small }) => ({
      name,
      size: rules['font-size']!,
      lineHeight: rules['line-height'] ?? 'normal',
      weight: rules['font-weight'] ?? '400',
      mobile: small['font-size'] ? `${small['font-size']}/${small['line-height'] ?? rules['line-height']}` : undefined
    }));
}
