import { type Lang, localizePath } from '#lib/i18n.ts';
import { isActive, SECTIONS } from '#lib/nav.ts';

/**
 * Root-relative links to site sections in rendered markdown get the language
 * prefix (`/blog` → `/id/blog`). Other paths (`/resume`, `/media/…`) have no
 * per-language version and stay as they are.
 */
export function localizeLinks(html: string, lang: Lang): string {
  return html.replace(/href="(\/(?!\/)[^"]*)"/g, (match, href: string) => {
    const [, path = '/', rest = ''] = /^([^?#]*)(.*)$/.exec(href) ?? [];
    if (!SECTIONS.some((section) => isActive(section.href, path))) return match;
    return `href="${localizePath(path, lang)}${rest}"`;
  });
}

/** Outbound share links for a page, every parameter URL-encoded. Order as before. */
export function shareLinks(url: string, title: string, description: string): { name: string; href: string }[] {
  const e = encodeURIComponent;
  const quoted = `"${description}"`;
  return [
    { name: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${e(url)}&quote=${e(quoted)}` },
    { name: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${e(url)}` },
    { name: 'Twitter', href: `https://twitter.com/intent/tweet?text=${e(`${quoted} ${url}`)}` },
    { name: 'Tumblr', href: `https://www.tumblr.com/widgets/share/tool/preview?posttype=link&canonicalUrl=${e(url)}&title=${e(title)}&caption=${e(description)}` },
    { name: 'WhatsApp', href: `https://api.whatsapp.com/send?text=${e(`${quoted}\n\n${url}`)}` },
    { name: 'Telegram', href: `https://telegram.me/share/url?url=${e(url)}&text=${e(`\n${quoted}`)}` }
  ];
}
