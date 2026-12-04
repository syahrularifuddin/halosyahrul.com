import { error } from '@sveltejs/kit';

import { getAllPostParams, getPosts } from '#lib/server/content.ts';
import { loadCard, renderOgPng } from '#lib/server/og.ts';
import type { RequestHandler } from './$types';

export const prerender = true;

/** `/{en,id}/blog/{slug}/og.png` only; there is no unprefixed variant. */
export const entries = getAllPostParams;

/** 1200×630 link card of a post. */
export const GET: RequestHandler = async ({ params }) => {
  const meta = (await getPosts(params.lang)).find((m) => m.slugOriginal === params.slug);
  if (!meta) error(404);
  const png = await renderOgPng(await loadCard(meta));
  return new Response(new Uint8Array(png), { headers: { 'content-type': 'image/png' } });
};
