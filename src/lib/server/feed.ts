import type { FeedChannel, FeedItem } from '#lib/feed.ts';
import { LOCALES } from '#lib/i18n.ts';
import { getPostBody, getPosts } from '#lib/server/content.ts';
import { renderMarkdown } from '#lib/server/markdown.ts';
import { AUTHOR_EMAIL, AUTHOR_GITHUB, AUTHOR_NAME, PRODUCTION_URL, SITE_NAME } from '#lib/site.ts';

/** Channel and items shared by `/rss/feed.xml` and `/rss/feed.json`: posts of both languages, newest first. */
export async function loadFeed(): Promise<{ channel: FeedChannel; items: FeedItem[] }> {
  const updated = new Date();
  const channel: FeedChannel = {
    title: SITE_NAME,
    description: `The personal site of ${AUTHOR_NAME}.`,
    link: PRODUCTION_URL,
    image: `${PRODUCTION_URL}/favicon.ico`,
    copyright: `All rights reserved ${updated.getUTCFullYear()}, ${AUTHOR_NAME}`,
    generator: AUTHOR_NAME,
    updated,
    rssUrl: `${PRODUCTION_URL}/rss/feed.xml`,
    jsonUrl: `${PRODUCTION_URL}/rss/feed.json`,
    author: { name: AUTHOR_NAME, email: AUTHOR_EMAIL, link: `https://github.com/${AUTHOR_GITHUB}` }
  };
  const posts = (await Promise.all(LOCALES.map(async (lang) => (await getPosts(lang)).map((meta) => ({ lang, meta }))))).flat();
  // stable: on equal dates English comes first
  posts.sort((a, b) => b.meta.date.localeCompare(a.meta.date));
  const items = await Promise.all(posts.map(async ({ lang, meta }) => ({
    title: meta.title,
    url: `${PRODUCTION_URL}/${lang}/blog/${meta.slugOriginal}`,
    description: meta.description,
    contentHtml: await renderMarkdown(await getPostBody(lang, meta.slugOriginal)),
    // YYYY-MM-DD parses as UTC midnight, whatever the build machine's zone
    date: new Date(meta.date)
  })));
  return { channel, items };
}
