import { PRODUCTION_URL } from '#lib/site.ts';

export const prerender = true;

export function GET() {
  return new Response(`User-Agent: *\nAllow: /\n\nHost: ${PRODUCTION_URL}\nSitemap: ${PRODUCTION_URL}/sitemap.xml\n`, {
    headers: { 'content-type': 'text/plain' }
  });
}
