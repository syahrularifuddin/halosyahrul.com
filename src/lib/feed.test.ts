import { describe, expect, it } from 'vitest';

import { cdata, escapeXml, type FeedChannel, jsonFeed, rss2 } from './feed.ts';

const channel: FeedChannel = {
  title: 'A & B',
  description: 'd',
  link: 'https://x.test',
  image: 'https://x.test/favicon.ico',
  copyright: 'c',
  generator: 'g',
  updated: new Date('2026-12-01T10:00:00Z'),
  rssUrl: 'https://x.test/rss/feed.xml',
  jsonUrl: 'https://x.test/rss/feed.json',
  author: { name: 'N', email: 'n@x.test', link: 'https://github.com/n' }
};
const item = { title: 'T <1>', url: 'https://x.test/en/blog/t?a=1&b=2', description: '', contentHtml: '<p>a ]]> b</p>', date: new Date('2026-11-23') };

describe('feed', () => {
  it('escapes text and splits CDATA terminators', () => {
    expect(escapeXml(`<a href="x">&'`)).toBe('&lt;a href=&quot;x&quot;&gt;&amp;&apos;');
    expect(cdata('a]]>b')).toBe('<![CDATA[a]]]]><![CDATA[>b]]>');
  });

  it('writes RSS 2.0 with UTC dates and no empty description', () => {
    const xml = rss2(channel, [item]);
    expect(xml).toContain('<title>A &amp; B</title>');
    expect(xml).toContain('<link>https://x.test/en/blog/t?a=1&amp;b=2</link>');
    expect(xml).toContain('<pubDate>Mon, 23 Nov 2026 00:00:00 GMT</pubDate>');
    expect(xml).toContain('<author>n@x.test (N)</author>');
    expect(xml).not.toContain('<description><![CDATA[');
    expect(xml).toContain('<content:encoded><![CDATA[<p>a ]]]]><![CDATA[> b</p>]]></content:encoded>');
  });

  it('writes JSON Feed 1', () => {
    const feed = JSON.parse(jsonFeed(channel, [{ ...item, description: 'sum' }]));
    expect(feed.version).toBe('https://jsonfeed.org/version/1');
    expect(feed.items[0]).toMatchObject({ id: item.url, url: item.url, summary: 'sum', date_modified: '2026-11-23T00:00:00.000Z', author: { name: 'N', url: 'https://github.com/n' } });
  });
});
