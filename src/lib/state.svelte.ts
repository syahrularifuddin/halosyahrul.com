import { page } from '$app/state';

import type { Lang } from '#lib/i18n.ts';

/** Small amount of cross-component UI state (runes, no stores). */
export const ui = $state({
  paletteOpen: false
});

/**
 * Slug per language of the post being viewed (from the post page's load data),
 * or null elsewhere. Read from page data so prerendered HTML already has it.
 */
export function postSlugs(): Partial<Record<Lang, string>> | null {
  return (page.data as { slugs?: Partial<Record<Lang, string>> }).slugs ?? null;
}
