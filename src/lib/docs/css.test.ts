import fs from 'node:fs';

import { describe, expect, it } from 'vitest';

import { contrastGrade, contrastRatio, cssBlocks, parseColor, themeTokens, typeScale } from './css';

const tokensCss = fs.readFileSync('src/lib/styles/tokens.css', 'utf8');
const baseCss = fs.readFileSync('src/lib/styles/base.css', 'utf8');

describe('contrastRatio', () => {
  it('matches the WCAG reference values', () => {
    expect(contrastRatio('#000', '#fff')).toBeCloseTo(21, 5);
    expect(contrastRatio('#fff', '#fff')).toBeCloseTo(1, 5);
    expect(contrastRatio('#777777', '#ffffff')).toBeCloseTo(4.48, 2);
  });

  it('is symmetric for opaque colours', () => {
    expect(contrastRatio('#1456f0', '#fff')).toBeCloseTo(contrastRatio('#fff', '#1456f0')!, 10);
  });

  it('composites a translucent foreground over the background', () => {
    expect(contrastRatio('rgba(0, 0, 0, 0)', '#fff')).toBeCloseTo(1, 5);
    expect(contrastRatio('rgba(0, 0, 0, 0.5)', '#fff')).toBeCloseTo(contrastRatio('#808080', '#fff')!, 1);
  });

  it('returns null for values that are not colours', () => {
    expect(contrastRatio('linear-gradient(red, blue)', '#fff')).toBeNull();
    expect(contrastRatio('#fff', '12px')).toBeNull();
  });
});

describe('contrastGrade', () => {
  it('uses the WCAG thresholds', () => {
    expect(contrastGrade(7)).toBe('AAA');
    expect(contrastGrade(4.5)).toBe('AA');
    expect(contrastGrade(4.49)).toBe('AA large');
    expect(contrastGrade(3)).toBe('AA large');
    expect(contrastGrade(2.99)).toBe('fail');
  });
});

describe('parseColor', () => {
  it('reads short and long hex and rgba', () => {
    expect(parseColor('#FFF')).toEqual([255, 255, 255, 1]);
    expect(parseColor('#1f2329')).toEqual([31, 35, 41, 1]);
    expect(parseColor('rgba(51, 109, 244, 0.1)')).toEqual([51, 109, 244, 0.1]);
    expect(parseColor('4px')).toBeNull();
  });
});

describe('cssBlocks', () => {
  it('skips the @import line and keeps at-rule bodies raw', () => {
    const blocks = cssBlocks("@import 'x.css';\n/* c { } */\na { color: red; }\n@media (x) { b { color: blue; } }");
    expect(blocks.map((b) => b.selector)).toEqual(['a', '@media (x)']);
    expect(blocks[1]!.body).toContain('b { color: blue; }');
  });
});

describe('themeTokens on tokens.css', () => {
  const { light, dark } = themeTokens(tokensCss);

  it('reads the light values and ignores breakpoint overrides', () => {
    expect(light['--surface']).toBe('#fff');
    expect(light['--text']).toBe('#1f2329');
    expect(light['--gutter']).toBe('24px');
  });

  it('layers the dark overrides on top of light', () => {
    expect(dark['--surface']).toBe('#16181c');
    expect(dark['--primary']).toBe(light['--primary']);
  });

  it('keeps every documented text pair at AA in both themes', () => {
    for (const theme of [light, dark]) {
      expect(contrastRatio(theme['--text']!, theme['--surface']!)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(theme['--text-2']!, theme['--surface']!)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(theme['--primary-text']!, theme['--surface']!)).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe('typeScale on base.css', () => {
  it('lists the type classes with their phone step', () => {
    const scale = typeScale(baseCss);
    expect(scale.map((s) => s.name)).toEqual(['t-display', 't-h2', 't-h3', 't-lead', 't-body', 't-small', 't-caption', 't-eyebrow']);
    expect(scale[0]).toEqual({ name: 't-display', size: '40px', lineHeight: '48px', weight: '600', mobile: '27px/36px' });
    expect(scale.find((s) => s.name === 't-small')!.mobile).toBeUndefined();
  });
});
