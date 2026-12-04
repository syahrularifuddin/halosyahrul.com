import type { Lang } from '#lib/i18n.ts';

/** Small amount of cross-component UI state (runes, no stores). */
export const ui = $state({
  paletteOpen: false,
  /** slug per language of the post being viewed; null elsewhere */
  postSlugs: null as Partial<Record<Lang, string>> | null
});
