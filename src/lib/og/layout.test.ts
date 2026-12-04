import { describe, expect, it } from 'vitest';

import { cardTitle, fitTags, keepLastWordsTogether, readTimeLabel, shareFormatOf, titleSize } from './layout.ts';

describe('og layout', () => {
  it('joins the last two words with a no-break space', () => {
    expect(keepLastWordsTogether('  Hello, World  ')).toBe('Hello, World');
    expect(keepLastWordsTogether('a b  c')).toBe('a b c');
    expect(keepLastWordsTogether('Single')).toBe('Single');
  });

  it('prefers a non-empty ogTitle', () => {
    expect(cardTitle('Long title here', ' Short one ')).toBe('Short one');
    expect(cardTitle('Long title here', '  ')).toBe('Long title here');
    expect(cardTitle('Long title here')).toBe('Long title here');
  });

  it('steps the title size down past each threshold', () => {
    const story: [number, number][] = [[80, 66], [60, 72]];
    expect(titleSize('x'.repeat(60), story, 80)).toBe(80);
    expect(titleSize('x'.repeat(61), story, 80)).toBe(72);
    expect(titleSize('x'.repeat(80), story, 80)).toBe(72);
    expect(titleSize('x'.repeat(81), story, 80)).toBe(66);
    expect(titleSize('x'.repeat(73), [[72, 52]], 58)).toBe(52);
    expect(titleSize('x'.repeat(72), [[72, 52]], 58)).toBe(58);
  });

  it('rounds read time up, at least one minute', () => {
    expect(readTimeLabel(0.2)).toBe('1 min read');
    expect(readTimeLabel(2.01)).toBe('3 min read');
  });

  it('keeps up to three tags that fit on one row', () => {
    expect(fitTags(['a', 'b', 'c', 'd'], 26, 920)).toEqual(['a', 'b', 'c']);
    // 26px: padX 21, gap 12; "x"*20 = 312 + 42 = 354 each, + 12 gap for the 2nd
    expect(fitTags(['x'.repeat(20), 'y'.repeat(20), 'z'], 26, 720)).toEqual(['x'.repeat(20), 'y'.repeat(20)]);
    expect(fitTags(['x'.repeat(20), 'y'.repeat(20)], 26, 719)).toEqual(['x'.repeat(20)]);
    expect(fitTags(['x'.repeat(100), 'b'], 26, 920)).toEqual([]);
  });

  it('parses share file names', () => {
    expect(shareFormatOf('9x16.jpg')).toBe('9x16');
    expect(shareFormatOf('1x1.jpg')).toBe('1x1');
    expect(shareFormatOf('2x1.jpg')).toBeNull();
    expect(shareFormatOf('4x5.png')).toBeNull();
  });
});
