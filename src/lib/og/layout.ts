/** Layout math for the post OG and share cards (MIGRATION.md 3.27). No I/O. */

export const OG_SIZE = { width: 1200, height: 630 };

export const SHARE_FORMATS = ['9x16', '4x5', '1x1'] as const;
export type ShareFormat = (typeof SHARE_FORMATS)[number];

export const SHARE_SIZES: Record<ShareFormat, { width: number; height: number }> = {
  '9x16': { width: 1080, height: 1920 },
  '4x5': { width: 1080, height: 1350 },
  '1x1': { width: 1080, height: 1080 }
};

/** `9x16.jpg` → `9x16`; anything else → null. */
export function shareFormatOf(file: string): ShareFormat | null {
  const format = file.replace(/\.jpg$/, '');
  return file.endsWith('.jpg') && (SHARE_FORMATS as readonly string[]).includes(format) ? (format as ShareFormat) : null;
}

/**
 * Glue the last two words with a no-break space so the title never ends on a
 * lone word. (satori's `textWrap: balance` narrows every line instead, and a
 * long title then runs past its line budget and gets cut.)
 */
export function keepLastWordsTogether(title: string): string {
  return title.trim().replace(/\s+(\S+)$/, ' $1');
}

/** `ogTitle` replaces the title when it is too long for a card. */
export function cardTitle(title: string, ogTitle?: string): string {
  return keepLastWordsTogether(ogTitle?.trim() || title);
}

/** The title font steps down as the title grows, so nothing reaches the line clamp. Steps are `[over N chars, size]`, longest first. */
export function titleSize(title: string, steps: [number, number][], base: number): number {
  return steps.find(([chars]) => title.length > chars)?.[1] ?? base;
}

export function readTimeLabel(minutes: number): string {
  return `${Math.max(1, Math.ceil(minutes))} min read`;
}

export const MAX_TAGS = 3;
/** width estimate per character, in em (the old mono advance; generous for DM Sans) */
export const TAG_ADVANCE = 0.6;

export function tagMetrics(fontSize: number) {
  return { padX: Math.round(fontSize * 0.8), gap: Math.round(fontSize * 0.48) };
}

/** Up to three tags that fit on one row of `maxWidth`; the first one that would overflow ends the row. */
export function fitTags(tags: string[], fontSize: number, maxWidth: number): string[] {
  const { padX, gap } = tagMetrics(fontSize);
  const shown: string[] = [];
  let used = 0;
  for (const tag of tags.slice(0, MAX_TAGS)) {
    const width = tag.length * fontSize * TAG_ADVANCE + padX * 2 + (shown.length ? gap : 0);
    if (used + width > maxWidth) break;
    shown.push(tag);
    used += width;
  }
  return shown;
}
