import { PRODUCTION_URL } from '#lib/site.ts';

export interface ShareTarget {
  id: 'facebook' | 'linkedin' | 'twitter' | 'tumblr' | 'whatsapp' | 'telegram';
  label: string;
  href: string;
}

/** `https://halosyahrul.com/{path}`; posts pass `{lang}/blog/{slug}`, About/Now pass `about` / `now`. */
export function shareUrl(path: string): string {
  return `${PRODUCTION_URL}/${path}`;
}

/** Share images exist for blog posts only (`{lang}/blog/{slug}`); returns the slug. */
export function postSlugFromPath(path: string): string | undefined {
  return /^[a-z]{2}\/blog\/([^/]+)$/.exec(path)?.[1];
}

export function hashtags(tags: string[]): string {
  return tags.map((tag) => `#${tag.replace(/\s+/g, '_')}`).join(' ');
}

/** Share intents in the old order. Every value is URL-encoded (the old `url` param was not). */
export function socialShareLinks({ url, title, description, tags }: { url: string; title: string; description: string; tags: string[] }): ShareTarget[] {
  const e = encodeURIComponent;
  const quoted = `"${description}"`;
  const tagLine = hashtags(tags);
  return [
    { id: 'facebook', label: 'Share on Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${e(url)}&quote=${e(`${quoted}\n\n${tagLine}`.trim())}` },
    { id: 'linkedin', label: 'Share on Linkedin', href: `https://www.linkedin.com/sharing/share-offsite/?url=${e(url)}` },
    { id: 'twitter', label: 'Share on Twitter', href: `https://twitter.com/intent/tweet?text=${e(`${quoted} ${url}\n\n${tagLine}`.trim())}` },
    {
      id: 'tumblr',
      label: 'Share on Tumblr',
      href: `https://www.tumblr.com/widgets/share/tool/preview?posttype=link&canonicalUrl=${e(url)}&title=${e(title)}&caption=${e(description)}`
    },
    { id: 'whatsapp', label: 'Share on Whatsapp', href: `https://api.whatsapp.com/send?text=${e(`${quoted}\n\n${url}`)}` },
    { id: 'telegram', label: 'Share on Telegram', href: `https://telegram.me/share/url?url=${e(url)}&text=${e(`\n${quoted}`)}` }
  ];
}

export const SHARE_IMAGE_FORMATS = [
  { id: '9x16', file: 'share/9x16.jpg', ext: 'jpg', type: 'image/jpeg', width: 1080, height: 1920 },
  { id: '4x5', file: 'share/4x5.jpg', ext: 'jpg', type: 'image/jpeg', width: 1080, height: 1350 },
  { id: '1x1', file: 'share/1x1.jpg', ext: 'jpg', type: 'image/jpeg', width: 1080, height: 1080 },
  { id: '1.91x1', file: 'og.png', ext: 'png', type: 'image/png', width: 1200, height: 630 }
] as const;

export type ShareImageFormat = (typeof SHARE_IMAGE_FORMATS)[number];

/** Same-origin image URL and the download file name for one format. */
export function shareImage(path: string, slug: string, format: ShareImageFormat): { src: string; fileName: string } {
  return { src: `/${path}/${format.file}`, fileName: `${slug}-${format.id}.${format.ext}` };
}
