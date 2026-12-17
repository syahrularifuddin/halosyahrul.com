import { pageCount } from '#lib/blog/pagination.ts';
import { localizePath, LOCALES } from '#lib/i18n.ts';
import { getPageContent, getPosts } from '#lib/server/content.ts';
import { BLOG_PAGINATION_LIMIT, PRODUCTION_URL } from '#lib/site.ts';

export const prerender = true;

/**
 * Canonical URLs only: English without a prefix, other languages with theirs
 * (the `/en/…` copies point their canonical elsewhere). `lastmod` is the
 * content's own date, left out where there is none. `/blog`, docs and
 * `/resume` stay out.
 */
export async function GET() {
  const urls: { path: string; lastmod?: string }[] = [];
  for (const lang of LOCALES) {
    const posts = await getPosts(lang);
    for (const dir of ['home', 'about', 'now'] as const) {
      const { meta } = await getPageContent(dir, lang);
      urls.push({ path: localizePath(dir === 'home' ? '/' : `/${dir}`, lang), lastmod: meta.date });
    }
    urls.push({ path: localizePath('/portfolio', lang) });
    for (let n = 1; n <= pageCount(posts.length, BLOG_PAGINATION_LIMIT); n++) {
      urls.push({ path: localizePath(`/blog/page/${n}`, lang), lastmod: posts[0]?.date });
    }
    for (const post of posts) urls.push({ path: localizePath(`/blog/${post.slugOriginal}`, lang), lastmod: post.date });
  }

  const body = urls
    .map(({ path, lastmod }) => {
      const loc = PRODUCTION_URL + (path === '/' ? '' : path);
      return `<url>\n<loc>${loc}</loc>\n${lastmod ? `<lastmod>${lastmod}</lastmod>\n` : ''}</url>\n`;
    })
    .join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}</urlset>\n`, {
    headers: { 'content-type': 'application/xml' }
  });
}
