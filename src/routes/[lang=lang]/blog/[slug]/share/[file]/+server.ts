import { error } from '@sveltejs/kit';

import { SHARE_FORMATS, shareFormatOf } from '#lib/og/layout.ts';
import { getAllPostParams, getPosts } from '#lib/server/content.ts';
import { loadCard, renderShareJpeg } from '#lib/server/og.ts';
import type { RequestHandler } from './$types';

export const prerender = true;

/** `/{en,id}/blog/{slug}/share/{9x16,4x5,1x1}.jpg` */
export async function entries() {
  return (await getAllPostParams()).flatMap((p) => SHARE_FORMATS.map((format) => ({ ...p, file: `${format}.jpg` })));
}

/** Story, feed and square share images of a post (JPEG q85 mozjpeg). */
export const GET: RequestHandler = async ({ params }) => {
  const format = shareFormatOf(params.file);
  const meta = format && (await getPosts(params.lang)).find((m) => m.slugOriginal === params.slug);
  if (!format || !meta) error(404);
  const jpeg = await renderShareJpeg(await loadCard(meta), format);
  return new Response(new Uint8Array(jpeg), { headers: { 'content-type': 'image/jpeg' } });
};
