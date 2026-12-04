import { rss2 } from '#lib/feed.ts';
import { loadFeed } from '#lib/server/feed.ts';

export const prerender = true;

export async function GET() {
  const { channel, items } = await loadFeed();
  return new Response(rss2(channel, items), { headers: { 'content-type': 'application/rss+xml; charset=utf-8' } });
}
