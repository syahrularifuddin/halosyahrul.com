import { pageCount } from '#lib/blog/pagination.ts';
import { LOCALES } from '#lib/i18n.ts';
import { getAllPostParams, getPosts } from '#lib/server/content.ts';
import { BLOG_PAGINATION_LIMIT, PRODUCTION_URL } from '#lib/site.ts';

export const prerender = true;

/**
 * Same set and order as the old sitemap (MIGRATION.md 3.24), written the way
 * Next.js wrote it. `/blog`, docs and `/resume` stay out, as before.
 */
export async function GET() {
  const paths: string[] = [];
  for (const page of ['', '/about', '/now', '/portfolio']) {
    paths.push(page, ...LOCALES.map((lang) => `/${lang}${page}`));
  }
  const pages = async (lang: (typeof LOCALES)[number]) =>
    Array.from({ length: pageCount((await getPosts(lang)).length, BLOG_PAGINATION_LIMIT) }, (_, i) => i + 1);
  for (const n of await pages('en')) paths.push(`/blog/page/${n}`);
  for (const lang of LOCALES) for (const n of await pages(lang)) paths.push(`/${lang}/blog/page/${n}`);
  const posts = await getAllPostParams();
  for (const { slug } of posts.filter((p) => p.lang === 'en')) paths.push(`/blog/${slug}`);
  for (const { lang, slug } of posts) paths.push(`/${lang}/blog/${slug}`);

  const lastmod = new Date().toISOString();
  const body = paths.map((p) => `<url>\n<loc>${PRODUCTION_URL}${p}</loc>\n<lastmod>${lastmod}</lastmod>\n</url>\n`).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}</urlset>\n`, {
    headers: { 'content-type': 'application/xml' }
  });
}
