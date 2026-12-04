/**
 * RSS 2.0 and JSON Feed 1 writers. Same elements and fields the `feed`
 * package produced for the old site (MIGRATION.md 3.25), without the package.
 */

export interface FeedAuthor {
  name: string;
  email: string;
  link: string;
}

export interface FeedChannel {
  title: string;
  description: string;
  link: string;
  image: string;
  copyright: string;
  generator: string;
  updated: Date;
  rssUrl: string;
  jsonUrl: string;
  author: FeedAuthor;
}

export interface FeedItem {
  title: string;
  /** also the link */
  url: string;
  description: string;
  contentHtml: string;
  date: Date;
}

export function escapeXml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]!);
}

/** CDATA section; a `]]>` inside is split across two sections. */
export function cdata(value: string): string {
  return `<![CDATA[${value.replaceAll(']]>', ']]]]><![CDATA[>')}]]>`;
}

export function rss2(channel: FeedChannel, items: FeedItem[]): string {
  const e = escapeXml;
  const { author } = channel;
  const entries = items.map((item) => `
        <item>
            <title>${cdata(item.title)}</title>
            <link>${e(item.url)}</link>
            <guid isPermaLink="false">${e(item.url)}</guid>
            <pubDate>${item.date.toUTCString()}</pubDate>${item.description ? `
            <description>${cdata(item.description)}</description>` : ''}
            <content:encoded>${cdata(item.contentHtml)}</content:encoded>
            <author>${e(`${author.email} (${author.name})`)}</author>
        </item>`).join('');
  return `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom">
    <channel>
        <title>${e(channel.title)}</title>
        <link>${e(channel.link)}</link>
        <description>${e(channel.description)}</description>
        <lastBuildDate>${channel.updated.toUTCString()}</lastBuildDate>
        <docs>https://validator.w3.org/feed/docs/rss2.html</docs>
        <generator>${e(channel.generator)}</generator>
        <image>
            <title>${e(channel.title)}</title>
            <url>${e(channel.image)}</url>
            <link>${e(channel.link)}</link>
        </image>
        <copyright>${e(channel.copyright)}</copyright>
        <atom:link href="${e(channel.rssUrl)}" rel="self" type="application/rss+xml"/>${entries}
    </channel>
</rss>`;
}

export function jsonFeed(channel: FeedChannel, items: FeedItem[]): string {
  const author = { name: channel.author.name, url: channel.author.link };
  return JSON.stringify({
    version: 'https://jsonfeed.org/version/1',
    title: channel.title,
    home_page_url: channel.link,
    feed_url: channel.jsonUrl,
    description: channel.description,
    icon: channel.image,
    author,
    items: items.map((item) => ({
      id: item.url,
      content_html: item.contentHtml,
      url: item.url,
      title: item.title,
      summary: item.description || undefined,
      date_modified: item.date.toISOString(),
      author
    }))
  }, null, 4);
}
