import type { Handle } from '@sveltejs/kit/hooks';

import { HTML_LANG, langFromPath } from '#lib/i18n.ts';

/** `<html lang>` per route at prerender time (`id-id` on `/id/*`). */
export const handle: Handle = ({ event, resolve }) =>
  resolve(event, {
    transformPageChunk: ({ html }) => html.replace('%lang%', HTML_LANG[langFromPath(event.url.pathname)])
  });
