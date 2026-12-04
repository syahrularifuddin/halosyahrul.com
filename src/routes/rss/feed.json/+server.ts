import { jsonFeed } from '#lib/feed.ts';
import { loadFeed } from '#lib/server/feed.ts';

export const prerender = true;

export async function GET() {
  const { channel, items } = await loadFeed();
  return new Response(jsonFeed(channel, items), { headers: { 'content-type': 'application/feed+json; charset=utf-8' } });
}
